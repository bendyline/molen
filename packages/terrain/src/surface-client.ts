/** Styled roads and paved areas, built on the reusable line-feature renderer. */
import {
  castStructure,
  disposeInstancedLater,
  SMALL_CASTER,
} from '@bendyline/molen-client/instancing';
import { createParkedVehicleBatch } from '@bendyline/molen-client/vehicles';
import type { VehiclePlacement } from '@bendyline/molen-schema';
import * as THREE from 'three';
import {
  appendAirportSurfaces,
  isAircraftPavementMesh,
  PAVED_AREAS_MESH,
  tagAirportPavement,
} from './airport-surfaces';
import { curbCarsNear, curbParkingCurbs, curbParkingLineSide } from './curb-parking';
import { gradeHighwayBridges } from './highway-grading';
import { hypot2 } from './hypot';
import { joinTerrainLines, sampleTerrainLine } from './line-path';
import {
  appendTerrainLineBand,
  appendTerrainSurfaceArea,
  appendTerrainWire,
  createTerrainBoxInstances,
  TERRAIN_PAVEMENT,
  TERRAIN_SURFACE_KIND,
  type TerrainBoxPlacement,
  type TerrainLineBand,
  type TerrainPaintBeneath,
  type TerrainRoadWear,
  TerrainSurfaceMeshBuilder,
  terrainLinePath,
  terrainPaintBeneath,
  WIRE_PIECES,
} from './linear-features';
import {
  TERRAIN_PAVING_TONE,
  terrainPavingAreaTone,
  terrainPavingTone,
  terrainRoadPavingTone,
} from './paving-tone';
import { normalizeRing, pointInPolygon, polygonBounds } from './polygon';
import type { TerrainPyramidTileLayerContext } from './pyramid-stream';
import { isTerrainMonorail } from './rail-features';
import { renderedGroundSampler } from './rendered-ground';
import { DEFAULT_ROAD_SIGN_PROFILE, type TerrainRoadSignProfile } from './road-sign-styles';
import { keepTerrainSemanticTile } from './semantic-packet';
import type {
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
  TerrainSemanticTile,
  TerrainTransportationFeature,
} from './semantic-types';
import { createStreetFrontage, forEachRun, frontageThreshold, settleRuns } from './street-frontage';
import { planStreetTrees } from './street-trees';
import {
  appendBridgeApproachSupport,
  appendBridgeStructure,
  approachSupportHalfWidth,
  bridgeDeckDepth,
  bridgeDeckHalfWidth,
  bridgeDeckProfile,
} from './surface-bridges';
import { incomingArm, surfaceJunctionControls } from './surface-controls';
import {
  appendTerrainSignGlow,
  appendTerrainStreetLights,
  createTerrainLampGlow,
  type TerrainStreetLight,
  updateTerrainStreetLights,
} from './surface-lights';
import {
  isSurfaceLink,
  type SurfaceJunction,
  SurfaceNetwork,
  type SurfaceRoad,
  sortedJunctionArms,
  surfaceHash,
  surfaceJunctionCorners,
} from './surface-network';
import { inferTerrainParkingAreas } from './surface-parking';
import { appendTerrainRailways, dressTerrainRailMeshes, TERRAIN_RAIL_MESHES } from './surface-rail';
import {
  appendSurfaceSign,
  STREET_NAME_MAST,
  type SurfaceSign,
  signFontLetters,
  streetNamePanelWidth,
} from './surface-sign-mesh';
import {
  crossStreetName,
  planSurfaceSigns,
  STREET_NAME_SIGNS_PER_TILE,
  surfaceFacadeIndex,
} from './surface-signage';
import {
  appendTerrainSignalLenses,
  type TerrainSignalHead,
  type TerrainTrafficSignalResolver,
  terrainSignalLensesShown,
  updateTerrainSurfaceSignals,
} from './surface-signals';
import {
  resolveTerrainSurfaceStyle,
  type TerrainParkedVehicle,
  type TerrainSurfaceOptions,
} from './surface-styles';
import { tagTerrainObject } from './tagged-objects';
import { terrainTrailGround, WOODS_WAY_TONE } from './trails';
import { inferLaneCount, isArterialRoad, isTrackTransport } from './transport-features';
import { setTerrainTunnelNight } from './tunnel-fittings';

export interface TerrainSurfaceStats {
  /** Resident tile fragments; a runway crossing tiles contributes more than once. */
  runways: number;
  taxiways: number;
  aprons: number;
  roads: number;
  parkingAreas: number;
  junctions: number;
  streetlights: number;
  /** Utility poles and hydrants along blocks with sidewalks. */
  streetFurniture: number;
  trafficSignals: number;
  roadSigns: number;
  /** Of `roadSigns`: corner name posts, wall and frame nameplates, and mast-arm name panels. */
  streetNameSigns: number;
  parkingBays: number;
  parkedCars: number;
  /** Of `parkedCars`: those at the curb of residential streets (curb-parking.ts). */
  curbCars: number;
  /** Railway track fragments, level crossings, turnouts and signals (see surface-rail). */
  railTracks: number;
  railCrossings: number;
  railSwitches: number;
  railSignals: number;
  detailLimited: boolean;
}

/** `surface` tags of bare ground, trodden rather than laid (gravel is laid). */
const EARTHEN = /ground|dirt|earth|mud/;

/** Dispose tile-owned buffers and GPU instance attributes, retaining shared materials. */
export function disposeTerrainSurfaceObject(object: THREE.Object3D): void {
  object.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh && mesh.userData.terrainOwnedGeometry) {
      mesh.geometry.dispose();
      mesh.userData.terrainOwnedGeometry = false;
    }
    if (mesh.userData.terrainOwnedInstances) {
      // No longer drawn: a few at a time, as three's dispose of each walks every geometry drawn.
      disposeInstancedLater(mesh as THREE.InstancedMesh);
      mesh.userData.terrainOwnedInstances = false;
    }
    if (mesh.userData.terrainOwnedTexture) {
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
        (material as THREE.MeshStandardMaterial).map?.dispose();
      mesh.userData.terrainOwnedTexture = false;
    }
    if (mesh.userData.terrainOwnedMaterial) {
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
        material.dispose();
      mesh.userData.terrainOwnedMaterial = false;
    }
  });
}

function areaKind(className: string, subclass = ''): 'parking' | 'plaza' | 'path' | undefined {
  const tag = `${className} ${subclass}`.toLowerCase();
  if (/parking|car_park/.test(tag) && !/garage|underground|multi.storey/.test(tag))
    return 'parking';
  // Platforms are raised beside their tracks by the railway painter (surface-rail).
  if (/platform/.test(tag)) return undefined;
  if (/pedestrian|plaza|square/.test(tag)) return 'plaza';
  if (/pavement|footway|sidewalk/.test(tag)) return 'path';
  return undefined;
}

/** Meters an area's frayed fringe reaches inside and outside its mapped edge. */
const FRINGE_INSIDE = 0.2;
const FRINGE_OUTSIDE = 0.3;

/**
 * Trace each ring of a paved area with a narrow band of the same surface that frays into the
 * ground outside it, so a lot or plaza no longer ends on a ruled polygon edge. `keep` drops
 * stretches that meet a road or building, where the edge belongs to them.
 */
function appendAreaFringe(
  builder: TerrainSurfaceMeshBuilder,
  polygon: TerrainSemanticPolygon,
  band: Omit<TerrainLineBand, 'width' | 'offset' | 'fray'>,
  keep: (points: readonly TerrainSemanticPoint[]) => boolean,
): void {
  const tileSize = builder.context.tileSize;
  for (const source of [polygon.outer, ...(polygon.holes ?? [])]) {
    const ring = normalizeRing(source);
    const first = ring[0];
    if (ring.length < 3 || first === undefined) continue;
    const path = terrainLinePath([...ring, first], tileSize);
    if (!(path.length > 0)) continue;
    // Which side is outside: probe just off the middle of the ring's longest segment.
    let longest = 0,
      probeAt = 0;
    for (let i = 1; i < path.distances.length; i++) {
      const span = (path.distances[i] ?? 0) - (path.distances[i - 1] ?? 0);
      if (span > longest) {
        longest = span;
        probeAt = (path.distances[i - 1] ?? 0) + span / 2;
      }
    }
    const probe = sampleTerrainLine(path, probeAt, 0.05);
    const outward = pointInPolygon([probe.x / tileSize, probe.z / tileSize], polygon) ? -1 : 1;
    appendTerrainLineBand(
      builder,
      path,
      {
        ...band,
        width: FRINGE_INSIDE + FRINGE_OUTSIDE,
        offset: (outward * (FRINGE_OUTSIDE - FRINGE_INSIDE)) / 2,
        fray: 'outer',
      },
      { spacing: 3, filter: keep },
    );
  }
}

/**
 * Meters that a lifted road's paving, cut where it meets a more important one on the level, runs
 * on into it: two decks agree to some centimeters, and cut at the edge that was a crack.
 */
const PAVING_OVERLAP = 0.3;
/** Meters between the stations along a street at which its sidewalks are decided. */
const SIDEWALK_STATION = 10;
/** Meters between the stations at which a street looks for a sidewalk mapped beside it. */
const MAPPED_WALK_STATION = 5;
/** Meters between the stations at which a two-lane road's passing zones are decided. */
const PASSING_STATION = 5;
/** Meters above its lift on the ground at which a junction's roads no longer stand on the ground. */
const RAISED_JUNCTION = 0.5;
/** Countries that leave most bridge decks as cast, bare concrete without a wearing course. */
const CONCRETE_DECKS: ReadonlySet<string> = new Set(['US', 'PR', 'GU', 'VI']);
/** Countries whose center lines are yellow (MUTCD and its neighbors, much of Latin America, Korea). */
const YELLOW_CENTER_LINES: ReadonlySet<string> = new Set([
  'US',
  'CA',
  'MX',
  'GT',
  'BZ',
  'SV',
  'HN',
  'NI',
  'CR',
  'PA',
  'CO',
  'VE',
  'EC',
  'PE',
  'BO',
  'BR',
  'PY',
  'UY',
  'AR',
  'CL',
  'KR',
]);
/** US dash pattern: 10 ft of paint, 30 ft of gap. */
const BROKEN_LINE: readonly [number, number] = [3, 9];
/** Paint widths: lane and center lines (about 4.5 in), edge lines (6 in), and the gap of a double line. */
const LINE_WIDTH = 0.11;
const EDGE_LINE_WIDTH = 0.15;
const DOUBLE_LINE_GAP = 0.11;

const ARTERIAL_RANKS = ['trunk', 'primary', 'secondary', 'tertiary'];

/** Freeways 0, then trunk to tertiary roads, other streets, service roads, and the rest. */
function roadImportance(road: SurfaceRoad): number {
  if (road.kind === 'motorway') return 0;
  const category = road.feature.subclass ?? road.feature.class;
  const rank = ARTERIAL_RANKS.findIndex((name) => category.startsWith(name));
  if (rank >= 0) return rank + 1;
  return road.kind === 'street' ? 5 : road.kind === 'service' ? 6 : 7;
}

/** Importance from which a road is a service road or a path (`roadImportance`). */
const SMALL_ROAD = 6;

function midpoint(a: TerrainSemanticPoint, b: TerrainSemanticPoint): TerrainSemanticPoint {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
}

const hash = surfaceHash;

/** Parked kinds at most this wide (meters) are two-wheelers, parked in rows across a bay. */
const PARKED_TWO_WHEELER_WIDTH = 1;
/** Street trees are indexed in cells this size (meters), for furniture keeping clear of them. */
const TREE_CELL = 8;
/** Curbside spaces, meters apart along the curb; cars at most this long and wide park there. */
const CURB_SLOT = 6.3;
const CURB_CAR_WIDTH = 2;
/** At most this many curbside cars are laid out per tile before the budget thins them. */
const CURB_CANDIDATES = 8000;
/** Meters between a curbside car's outer side and the curb face. */
const CURB_GAP = 0.2;

/** Stable weighted selection, shared by synchronous and worker surface generation. */
export function pickParkedVehicle(
  vehicles: readonly TerrainParkedVehicle[],
  u: number,
): TerrainParkedVehicle | undefined {
  const eligible = vehicles.filter((v) => Number.isFinite(v.weight ?? 1) && (v.weight ?? 1) > 0);
  let draw = u * eligible.reduce((total, v) => total + (v.weight ?? 1), 0);
  for (const v of eligible) {
    draw -= v.weight ?? 1;
    if (draw < 0) return v;
  }
  return eligible.at(-1);
}

/** Surface meshes are tile-local, clipped, batched and deterministic. */
export function createTerrainSurfaceObject(
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  options: TerrainSurfaceOptions = {},
  roadMaterial?: THREE.Material,
  renderVehicles = true,
): THREE.Group {
  const style = resolveTerrainSurfaceStyle(options.style, options.details);
  const details = options.details ?? {};
  const regionalProfile = options.signProfile ?? DEFAULT_ROAD_SIGN_PROFILE;
  const signProfile =
    options.drivingSide === undefined
      ? regionalProfile
      : { ...regionalProfile, drivingSide: options.drivingSide };
  const side = signProfile.drivingSide === 'left' ? -1 : 1;
  const parkedVehicles = details.parkedVehicles ?? [];
  // The parked two-wheelers among them, gathered the first time a bay draws one.
  let twoWheelers: TerrainParkedVehicle[] | undefined;
  const detailed =
    context.pyramid.maxLevel - context.address.level <= (details.detailLevelsBelowMax ?? 0);
  // What markings are painted on: from afar they fade into these (TerrainLineBand.beneath).
  const roadBeneath: TerrainPaintBeneath = { color: style.road };
  const parkingBeneath: TerrainPaintBeneath = {
    color: style.parking,
    surface: TERRAIN_SURFACE_KIND.parking,
  };
  // Paving is resurfaced a stretch and a lot at a time: each stretch of paved road and each lot
  // takes a tone of its own about the style's color (paving-tone.ts), from tile-local X/Z.
  const pavingStops = style.pavingTone ?? TERRAIN_PAVING_TONE;
  const roadTone = (x: number, z: number): number =>
    terrainPavingTone(context.origin[0] + x, context.origin[1] + z, pavingStops);
  // Each road's own tones: its class's stretch and spread (a freeway changes tone about every
  // kilometre, a side street every block), seeded by its name or ref (paving-tone.ts).
  const roadTones = new Map<SurfaceRoad, (x: number, z: number) => number>();
  const concreteDecks = signProfile.countries.some((country) => CONCRETE_DECKS.has(country));
  const toneFor = (road: SurfaceRoad): ((x: number, z: number) => number) => {
    let tone = roadTones.get(road);
    if (!tone) {
      const importance = roadImportance(road);
      const key = road.feature.name ?? road.feature.ref;
      const deck =
        concreteDecks && !!road.feature.bridge && !road.unpaved && importance < SMALL_ROAD;
      tone = (x, z) =>
        terrainRoadPavingTone(
          context.origin[0] + x,
          context.origin[1] + z,
          pavingStops,
          importance,
          key,
          deck,
        );
      roadTones.set(road, tone);
    }
    return tone;
  };
  // An unpaved way lies in the woods' shade and litter where it runs through them.
  let trailGround: ReturnType<typeof terrainTrailGround> | undefined;
  const woodsTone = (x: number, z: number): number => {
    trailGround ??= terrainTrailGround(tile, context.tileSize);
    return trailGround(x, z) === 'woods' ? WOODS_WAY_TONE : 1;
  };
  // What a road mark fades into: the stretch of the road it is painted on (`toneFor` the arm's
  // road while a junction's marks are drawn), else the unnamed street tone.
  let markTone = roadTone;
  const group = new THREE.Group();
  group.name = 'semantic:surfaces';
  // Draped over the ground: receives sun shadows, never casts them onto itself.
  group.userData.shadowCaster = false;
  group.userData.surfaceStyle = style.id;
  const stats: TerrainSurfaceStats = {
    runways: tile.transportation.filter((f) => (f.subclass ?? f.class) === 'runway').length,
    taxiways: tile.transportation.filter((f) => (f.subclass ?? f.class) === 'taxiway').length,
    aprons: tile.landcover.filter((f) => (f.subclass ?? f.class) === 'apron').length,
    roads: 0,
    parkingAreas: 0,
    junctions: 0,
    streetlights: 0,
    streetFurniture: 0,
    trafficSignals: 0,
    roadSigns: 0,
    streetNameSigns: 0,
    parkingBays: 0,
    parkedCars: 0,
    curbCars: 0,
    railTracks: 0,
    railCrossings: 0,
    railSwitches: 0,
    railSignals: 0,
    detailLimited: false,
  };
  group.userData.surfaceStats = stats;
  appendAirportSurfaces(group, tile, context, options, roadMaterial);
  // Graded on the rendered ground, like the deck profiles that read the grading back.
  const renderedGround = renderedGroundSampler(
    context.heightfield,
    context.origin,
    context.tileSize,
    context.surfaceResolution,
  );
  // Monorails the host draws as guideways are not roads, rails or bridges here.
  const transportation =
    details.monorails === 'host'
      ? tile.transportation.filter((feature) => !isTerrainMonorail(feature))
      : tile.transportation;
  const graded = gradeHighwayBridges(transportation, context.tileSize, (x, z) =>
    renderedGround(context.origin[0] + x, context.origin[1] + z),
  );
  const network = new SurfaceNetwork(
    { ...tile, transportation: [...graded] },
    context.tileSize,
    style,
  );
  if (detailed) {
    network.findJunctions();
    // Before any band is built: mapped footways inside a turning circle are clipped away.
    if (style.sidewalks) network.findTurningCircles();
  }
  // Built-up frontage, for which stretches of street have sidewalks (street-frontage.ts, which
  // street trees read too): building centroids and mapped commercial land. A sidewalk on every
  // street gave country lanes and farm roads curbs and concrete through open fields.
  const frontage = createStreetFrontage(tile, context.tileSize);
  // Per street, which 10 m stations are built up: there it has sidewalks (when the style draws
  // them), and its markings are a city street's rather than a country road's.
  const builtStations = new Map<SurfaceRoad, Uint8Array>();
  const stationsFor = (road: SurfaceRoad): Uint8Array => {
    let stations = builtStations.get(road);
    if (stations) return stations;
    const count = Math.ceil(road.path.length / SIDEWALK_STATION) + 1;
    stations = new Uint8Array(count);
    const threshold = frontageThreshold(road.feature.subclass ?? road.feature.class);
    if (road.kind === 'street') {
      for (let i = 0; i < count; i++) {
        const p = sampleTerrainLine(road.path, Math.min(road.path.length, i * SIDEWALK_STATION));
        stations[i] = frontage.builtUp(p.x, p.z, threshold) ? 1 : 0;
      }
      // A sidewalk runs on past the last house to the corner instead of stopping lot by lot.
      settleRuns(stations, 4, 12, 8);
    }
    builtStations.set(road, stations);
    return stations;
  };
  const builtAt = (road: SurfaceRoad, distance: number): boolean =>
    stationsFor(road)[Math.round(Math.max(0, distance) / SIDEWALK_STATION)] === 1;
  const urbanRoad = (road: SurfaceRoad): boolean => stationsFor(road).includes(1);
  const walkable = (road: SurfaceRoad): boolean =>
    style.sidewalks &&
    road.kind === 'street' &&
    !road.feature.bridge &&
    !road.unpaved &&
    // A living street is a shared surface, curb to curb.
    (road.feature.subclass ?? road.feature.class) !== 'living_street';
  const sidewalkAt = (road: SurfaceRoad, distance: number): boolean =>
    walkable(road) && builtAt(road, distance);
  const sidewalked = (road: SurfaceRoad): boolean => walkable(road) && urbanRoad(road);
  /**
   * Per station along a street's `side` (-1 or 1, as its offsets), whether its sidewalk there is
   * mapped as a way of its own. A mapped sidewalk turns off at each corner and may break at a
   * driveway: gaps of up to 30 m are closed, or each would get a stub of inferred sidewalk.
   */
  const mappedSidewalk = (road: SurfaceRoad, side: number): Uint8Array => {
    const stations = new Uint8Array(Math.ceil(road.path.length / MAPPED_WALK_STATION) + 1);
    for (let i = 0; i < stations.length; i++) {
      const p = sampleTerrainLine(road.path, Math.min(road.path.length, i * MAPPED_WALK_STATION));
      const mapped = network.sidewalkMapped(
        p.x,
        p.z,
        -p.dz * side,
        p.dx * side,
        road.width / 2,
        style.sidewalkWidth,
      );
      stations[i] = mapped ? 1 : 0;
    }
    settleRuns(stations, 2, 2, 0);
    return stations;
  };
  // Asphalt condition by class: busy roads are resurfaced, side streets and alleys wait.
  const wearOf = (road: SurfaceRoad): TerrainRoadWear => {
    if (road.kind === 'service') return 3;
    if (road.kind === 'motorway') return 0;
    const category = road.feature.subclass ?? road.feature.class;
    if (/^(trunk|primary)/.test(category)) return 0;
    if (/^(secondary|tertiary)/.test(category)) return 1;
    return 2;
  };
  // Lanes as the traffic simulation drives them (ambient's `roadLanes`), so paint, wheel tracks
  // and simulated cars agree: no lane under 2.5 m, and an untagged one-way about 3.3 m a lane.
  const laneCount = (road: SurfaceRoad): number => {
    const oneway = road.feature.oneway === true;
    const minimum = oneway ? 1 : 2;
    let lanes = inferLaneCount(road.feature, road.width);
    if (road.width / lanes < 2.5) lanes = Math.max(minimum, Math.floor(road.width / 2.5));
    if (oneway && road.feature.lanes === undefined)
      lanes = Math.max(1, Math.min(lanes, Math.round(road.width / 3.3)));
    return Math.max(minimum, lanes);
  };
  // Center lines are yellow in the Americas and Korea, white nearly everywhere else.
  const centerColor =
    signProfile.countries.length === 0 ||
    signProfile.countries.some((country) => YELLOW_CENTER_LINES.has(country))
      ? style.center
      : style.white;
  // A country road (no curb) has a gravel shoulder outside its edge line; a curbed street only
  // the gutter's seam.
  const shoulder = (road: SurfaceRoad): number =>
    road.unpaved
      ? 0.7
      : road.kind === 'motorway'
        ? isSurfaceLink(road)
          ? 0.8
          : 2
        : road.kind === 'street' && !urbanRoad(road) && !road.feature.bridge
          ? 0.8
          : 0.3;
  // Overlapping roads' paving must not share a plane: past the carriageway edge, each reaches
  // over its shoulders or, beyond a curb, its sidewalks.
  network.stackRoads((road) =>
    Math.max(shoulder(road), sidewalked(road) ? style.sidewalkWidth + 0.18 : 0),
  );
  const controls = surfaceJunctionControls(
    tile,
    network.junctions,
    context.tileSize,
    details.inferStopSigns ?? signProfile.inferStopSigns,
  );
  // Where each road meets a junction: the distance along it at which its arm leaves the
  // junction, which way along the road leads away, and whether the junction has signals.
  const approaches = new Map<
    SurfaceRoad,
    { distance: number; outward: number; signal: boolean }[]
  >();
  for (const node of network.junctions)
    for (const arm of node.arms) {
      const tangent = sampleTerrainLine(arm.road.path, arm.distance);
      const list = approaches.get(arm.road) ?? [];
      list.push({
        distance: arm.distance,
        outward: tangent.dx * arm.dx + tangent.dz * arm.dz >= 0 ? 1 : -1,
        signal: controls.get(node)?.signal === true,
      });
      approaches.set(arm.road, list);
    }
  type JunctionArm = SurfaceJunction['arms'][number];
  const arterialRoad = (road: SurfaceRoad, width = road.width): boolean =>
    isArterialRoad(road.feature.subclass ?? road.feature.class, width);
  /**
   * Whether an arm carries a marked crosswalk: every arm of a signal, and a stop- or
   * yield-controlled arm meeting an arterial or at a mapped all-way stop. Where two quiet streets
   * meet (stops inferred there or not), the crossing is legal but unmarked, as on most
   * residential corners.
   */
  const crosswalkAt = (node: SurfaceJunction, arm: JunctionArm): boolean => {
    const control = controls.get(node);
    if (!style.crossings || !control || !builtAt(arm.road, arm.distance)) return false;
    if (control.signal) return true;
    if (!control.stops.has(arm) && !control.yields.has(arm)) return false;
    return (
      node.arms.some((a) => arterialRoad(a.road, a.width)) ||
      (control.allWay && control.source === 'mapped')
    );
  };
  // Where each road's lines end at each junction it meets. A road with the right of way past
  // side streets that join from one side only (a tee), and that stop, yield or are minor, keeps
  // its lines across their mouths, as a through road does; its paint over their pavement is
  // dropped separately. Otherwise lines end at the crossing road's edge, and on an approach that
  // stops, yields or meets a signal, at the stop line or crosswalk.
  interface LineEnds {
    through: boolean;
    /** Clear of paint within this distance (m) of the junction's cores. */
    clear: number;
    /** Along-road spans to keep clear: outward of an arm from -inside to reach. */
    held: { distance: number; outward: number; inside: number; reach: number }[];
  }
  const lineEnds = new Map<SurfaceRoad, Map<SurfaceJunction, LineEnds>>();
  for (const node of network.junctions) {
    const control = controls.get(node);
    const held = (arm: JunctionArm): boolean =>
      control?.signal === true ||
      control?.stops.has(arm) === true ||
      control?.yields.has(arm) === true;
    for (const road of new Set(node.arms.map((arm) => arm.road))) {
      const own = node.arms.filter((arm) => arm.road === road);
      const others = node.arms.filter((arm) => arm.road !== road);
      const major = arterialRoad(road);
      const along = own[0] as JunctionArm;
      const sides = new Set(others.map((arm) => Math.sign(along.dx * arm.dz - along.dz * arm.dx)));
      const through =
        control?.signal !== true &&
        own.length >= 2 &&
        sides.size === 1 &&
        !own.some(held) &&
        others.every(
          (arm) => held(arm) || !incomingArm(arm) || (major && !arterialRoad(arm.road, arm.width)),
        );
      const ends: LineEnds = {
        through,
        clear: Math.max(0, ...others.map((arm) => arm.width / 2)) + 2,
        held: [],
      };
      for (const arm of own) {
        if (!held(arm)) continue;
        const tangent = sampleTerrainLine(road.path, arm.distance);
        const crosswalk = crosswalkAt(node, arm);
        ends.held.push({
          distance: arm.distance,
          outward: tangent.dx * arm.dx + tangent.dz * arm.dz >= 0 ? 1 : -1,
          // Back across the junction to the far arm, or across the whole of it.
          inside:
            own.length >= 2
              ? Math.max(...own.map((other) => Math.abs(other.distance - arm.distance)))
              : node.radius * 2 + 6,
          // Past the stop line (or yield teeth) of an incoming approach, else the crosswalk.
          reach: !incomingArm(arm) ? (crosswalk ? 1.6 : 0.5) : (crosswalk ? 2.8 : 1) + 0.8,
        });
      }
      const map = lineEnds.get(road) ?? new Map<SurfaceJunction, LineEnds>();
      map.set(node, ends);
      lineEnds.set(road, map);
    }
  }
  /** Whether `distance` along `road` lies within `reach` meters out along a junction's arm. */
  const nearJunction = (
    road: SurfaceRoad,
    distance: number,
    reach: number,
    signalsOnly = false,
  ): boolean =>
    (approaches.get(road) ?? []).some((arm) => {
      const out = (distance - arm.distance) * arm.outward;
      return (!signalsOnly || arm.signal) && out >= -2 && out <= reach;
    });
  /**
   * Where a two-lane road allows passing, per 5 m station: not on curves (sight distance; the
   * heading turning more than about 11° over 90 m, a radius under ~450 m), not within 60 m of a
   * junction, not on bridges, and not in zones too short to finish a pass (under ~120 m).
   */
  const passingZones = (road: SurfaceRoad): Uint8Array => {
    const count = Math.ceil(road.path.length / PASSING_STATION) + 1;
    const zones = new Uint8Array(count);
    const heading = (distance: number): number => {
      const t = sampleTerrainLine(road.path, Math.max(0, Math.min(road.path.length, distance)));
      return Math.atan2(t.dz, t.dx);
    };
    for (let i = 0; i < count; i++) {
      const distance = i * PASSING_STATION;
      let turn = heading(distance + 45) - heading(distance - 45);
      turn = Math.abs(((turn + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      zones[i] = turn < 0.2 && !road.feature.bridge && !nearJunction(road, distance, 60) ? 1 : 0;
    }
    forEachRun(zones, 1, (start, end) => {
      if (start > 0 && end < count && end - start < 24) zones.fill(0, start, end);
    });
    return zones;
  };
  const pavement = new TerrainSurfaceMeshBuilder(context);
  const roads = new TerrainSurfaceMeshBuilder(context);
  const edges = new TerrainSurfaceMeshBuilder(context);
  const marks = new TerrainSurfaceMeshBuilder(context);
  const bridges = new TerrainSurfaceMeshBuilder(context);
  const approachSupports = new TerrainSurfaceMeshBuilder(context);
  // Every pavement mesh carries surfaceDetail, so one material program serves them all.
  for (const builder of [pavement, roads, edges, marks])
    builder.ensureAttribute('surfaceDetail', 4);
  const bridgeProfiles = new Map<SurfaceRoad, (x: number, z: number) => number>();
  const groundEnds = new Set<string>();
  for (const road of network.roads)
    if (!road.feature.bridge)
      for (const [x, z] of [road.path.points[0], road.path.points.at(-1)] as TerrainSemanticPoint[])
        groundEnds.add(`${Math.round(x * 10)}/${Math.round(z * 10)}`);
  for (const road of network.roads) {
    if (
      !road.feature.bridge &&
      !road.feature.bridgeConnections?.length &&
      !road.feature.bridgeApproachProfile?.length
    )
      continue;
    const profile = bridgeDeckProfile(road, bridges, groundEnds);
    bridgeProfiles.set(road, profile);
  }
  const heightOnRoad = (road: SurfaceRoad, x: number, z: number): number =>
    bridgeProfiles.get(road)?.(x, z) ??
    context.heightfield.sampleHeight(context.origin[0] + x, context.origin[1] + z) + road.elevation;
  const covered = (road: SurfaceRoad, x: number, z: number): boolean =>
    network.overlappingPavement(x, z, road, heightOnRoad);
  // A barrier opens where another carriageway's pavement runs into it, and where any way, a
  // footpath or stair included, meets the deck across its edge at the deck's height.
  const opening =
    (road: SurfaceRoad) =>
    (x: number, z: number, dx: number, dz: number): boolean =>
      covered(road, x, z) || network.joinsAcross(x, z, road, dx, dz, heightOnRoad);
  for (const [road, profile] of bridgeProfiles) {
    if (road.feature.bridge)
      appendBridgeStructure(bridges, road, profile, detailed ? 6 : 16, {
        shoulder: detailed ? shoulder(road) : 0.3,
        covered: opening(road),
        supportBlocked: (x, z) => network.pavementBelow(x, z, road, heightOnRoad),
      });
    else
      appendBridgeApproachSupport(
        approachSupports,
        road,
        profile,
        detailed ? 2 : 6,
        detailed ? shoulder(road) : 0,
        // Parapets are street detail: a few decimeters wide, for the finest tiles only.
        detailed ? { covered: opening(road) } : undefined,
      );
  }
  const bridgeMesh = bridges.weldedMesh('surfaces:bridges', roadMaterial);
  if (bridgeMesh) {
    castStructureShadow(bridgeMesh);
    group.add(bridgeMesh);
  }
  const supportMesh = approachSupports.weldedMesh('surfaces:approach-supports', roadMaterial);
  if (supportMesh) {
    castStructureShadow(supportMesh);
    supportMesh.receiveShadow = true;
    group.add(supportMesh);
  }
  // How far a deck's structure reaches from its line, plus the half width of a lamp head.
  const deckReach = (road: SurfaceRoad): number =>
    (road.feature.bridge
      ? bridgeDeckHalfWidth(road, shoulder(road))
      : approachSupportHalfWidth(road, shoulder(road))) + 0.3;
  /**
   * Whether a deck's structure occupies any height from `from` to `to` over a point: a bridge's
   * slab, or a raised approach, which is solid from its pavement down to the ground. Lamps,
   * poles and their wires stand on the ground beside the roads, so where a road passes under an
   * overpass or alongside a ramp climbing to one, they stood up through its pavement (a mast-arm
   * lamp through a flyover ramp at Castanheira, Belém).
   */
  const deckThrough = (x: number, z: number, from: number, to: number): boolean => {
    for (const road of network.roadsWithin(x, z, deckReach)) {
      const profile = bridgeProfiles.get(road);
      if (profile === undefined) continue;
      const top = profile(x, z);
      const bottom = road.feature.bridge ? top - bridgeDeckDepth(road) : -Infinity;
      if (top > from && bottom < to) return true;
    }
    return false;
  };
  const fixtures: TerrainBoxPlacement[] = [];
  const signalHeads: TerrainSignalHead[] = [];
  const streetLights: TerrainStreetLight[] = [];
  // Arterials keep the mast-arm lamp reaching over their traffic; other streets get a post-top.
  const mastArmRoad = (road: SurfaceRoad): boolean =>
    road.kind === 'motorway' ||
    /^(trunk|primary)/.test(road.feature.subclass ?? road.feature.class) ||
    laneCount(road) >= 4;
  /**
   * A lamp standing at `x, z` on `ground`; `dx, dz` (unit) is the way its arm would reach. False,
   * with nothing placed, where a deck passes through the pole, the arm or the head.
   */
  const streetLamp = (
    x: number,
    z: number,
    ground: number,
    dx: number,
    dz: number,
    arm: boolean,
    groundLift: number,
    footing = false,
  ): boolean => {
    // From just above its footing (a ramp starting from the ground beside it is not over it) to
    // a little over the top of the head; out along the arm to the head's far end.
    const top = ground + (arm ? 7.45 : 5.1) + 0.2;
    const reach = arm ? [0, 0.9, 1.8, 2.25] : [0];
    if (reach.some((r) => deckThrough(x + dx * r, z + dz * r, ground + 0.5, top))) return false;
    const yaw = Math.atan2(dx, dz);
    fixtures.push(
      arm
        ? { x, z, y: ground + 3.7, yaw, size: [0.16, 7.4, 0.16], color: '#667078' }
        : { x, z, y: ground + 2.25, yaw, size: [0.14, 4.5, 0.14], color: '#667078' },
    );
    if (footing)
      fixtures.push({ x, z, y: ground + 0.15, yaw, size: [0.45, 0.3, 0.45], color: '#888d8b' });
    if (!arm) {
      fixtures.push(
        { x, z, y: ground + 4.75, yaw, size: [0.38, 0.5, 0.38], color: '#efe8ba' },
        { x, z, y: ground + 5.04, yaw, size: [0.5, 0.08, 0.5], color: '#667078' },
      );
      streetLights.push({ x, z, y: ground + 4.75, yaw, groundLift, post: true });
      return true;
    }
    fixtures.push(
      {
        x: x + dx * 0.9,
        z: z + dz * 0.9,
        y: ground + 7.35,
        yaw,
        size: [0.12, 0.12, 1.9],
        color: '#667078',
      },
      {
        x: x + dx * 1.8,
        z: z + dz * 1.8,
        y: ground + 7.3,
        yaw,
        size: [0.48, 0.18, 0.85],
        color: '#efe8ba',
      },
    );
    streetLights.push({ x: x + dx * 1.8, z: z + dz * 1.8, y: ground + 7.2, yaw, groundLift });
    return true;
  };
  const vehicles: VehiclePlacement[] = [];
  group.userData.vehicles = vehicles;
  tagTerrainObject('parked-vehicles', group);
  let fixtureCount = 0;
  let remaining = details.maxDetailElements ?? 16_000;
  const parkingReserve = Math.floor(remaining * 0.35);
  const maxFixtures = details.maxFixturesPerTile ?? 160;
  const maxStreetlights = details.maxStreetlightsPerTile ?? Math.round(maxFixtures * 1.5);
  const maxLotCars = details.maxLotCarsPerTile ?? maxFixtures * 4;
  // Every car the occupancy puts in a bay, with its bay's rank. Over the budget the lowest ranks
  // stay, thinning all of a tile's lots alike: filled in order, the first few lots took the lot.
  const lotCandidates: {
    rank: number;
    x: number;
    z: number;
    yaw: number;
    vehicle: TerrainParkedVehicle;
    color: string;
  }[] = [];
  // Poles, lines and hydrants have their own budget, so they never crowd out lights and signals.
  // A finest tile can hold well over ten kilometers of suburban street; at a box or two per
  // element these budgets furnish all of it rather than only the roads that come first.
  let furniture = 0;
  const maxFurniture = 1200;
  type Pin = [number, number, number];
  type Crossarm = [Pin, Pin];
  const spans: [Crossarm, Crossarm][] = [];
  const wireSag = 0.3;
  const clearsDeck = (a: Pin, b: Pin): boolean => {
    if (!bridgeProfiles.size) return true;
    const steps = Math.ceil(hypot2(b[0] - a[0], b[2] - a[2]) / 4);
    for (let k = 1; k < steps; k++) {
      const t = k / steps;
      const y = a[1] + (b[1] - a[1]) * t;
      // Leave room for both the straight span and its dip on a sloping street.
      if (
        deckThrough(a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t, y - wireSag - 0.5, y + 0.5)
      )
        return false;
    }
    return true;
  };
  // Mailboxes and bins on residential streets, again with a budget of their own: a vaulted
  // mailbox is ten small boxes, so this still covers several hundred lots.
  let clutter = 0;
  const maxClutter = 4800;
  const exclusions = [
    ...tile.buildings.flatMap((b) => b.polygons),
    ...tile.water.flatMap((w) => w.polygons ?? []),
  ];
  const exclusionCells = new Map<string, TerrainSemanticPolygon[]>();
  const exclusionCellSize = Math.max(24, context.tileSize / 64);
  for (const polygon of exclusions) {
    const bounds = polygonBounds(polygon);
    const minX = Math.floor(Math.max(-1, bounds[0] * context.tileSize) / exclusionCellSize);
    const minZ = Math.floor(Math.max(-1, bounds[1] * context.tileSize) / exclusionCellSize);
    const maxX = Math.floor(
      Math.min(context.tileSize + 1, bounds[2] * context.tileSize) / exclusionCellSize,
    );
    const maxZ = Math.floor(
      Math.min(context.tileSize + 1, bounds[3] * context.tileSize) / exclusionCellSize,
    );
    for (let x = minX; x <= maxX; x++)
      for (let z = minZ; z <= maxZ; z++) {
        const key = `${x}/${z}`;
        const cell = exclusionCells.get(key) ?? [];
        cell.push(polygon);
        exclusionCells.set(key, cell);
      }
  }
  const blocked = (x: number, z: number): boolean =>
    (
      exclusionCells.get(
        `${Math.floor(x / exclusionCellSize)}/${Math.floor(z / exclusionCellSize)}`,
      ) ?? []
    ).some((p) => pointInPolygon([x / context.tileSize, z / context.tileSize], p));
  const inTile = (x: number, z: number): boolean =>
    x >= 0 && z >= 0 && x < context.tileSize && z < context.tileSize;
  const signsShown =
    detailed && style.roadSigns !== false && (style.roadSigns || style.id === 'modern');
  // Street names the fonts cannot letter (a Japanese name in a Latin face) are not posted.
  const lettered = options.fonts
    ? signFontLetters(options.fonts, signProfile, options.signFont)
    : undefined;
  const signs: SurfaceSign[] = signsShown
    ? planSurfaceSigns(
        tile,
        context,
        network,
        controls,
        blocked,
        maxFixtures,
        bridgeProfiles,
        signProfile,
        options.routeShields,
        {
          ...(lettered ? { lettered } : {}),
          ...(signProfile.streetNames?.mount === 'wall'
            ? { facades: surfaceFacadeIndex(tile.buildings, context.tileSize) }
            : {}),
        },
      )
    : [];
  group.userData.roadSigns = signs;
  const signFaces = new TerrainSurfaceMeshBuilder(context);
  // Street names are small lettering: their own mesh, with a shorter draw distance.
  const nameFaces = new TerrainSurfaceMeshBuilder(context);
  // Blank backs and edges: apart, so only the lettered faces glow at night.
  const signBacks = new TerrainSurfaceMeshBuilder(context);
  for (const sign of signs)
    appendSurfaceSign(
      sign.kind === 'street-name' ? nameFaces : signFaces,
      fixtures,
      sign,
      options.fonts,
      options.signFont,
      options.routeShields,
      signBacks,
    );
  // Corner names have their own cap (STREET_NAME_SIGNS_PER_TILE): never crowding out signals.
  const cornerNames = signs.filter((sign) => sign.kind === 'street-name');
  // A junction is one post, or two plates (walls or frames).
  const namedCorners =
    cornerNames.filter((sign) => sign.mount === 'post').length +
    Math.ceil(cornerNames.filter((sign) => sign.mount !== 'post').length / 2);
  fixtureCount += signs.length - cornerNames.length;
  stats.roadSigns = signs.length;
  stats.streetNameSigns = cornerNames.length;
  // Mapped residential land, for clutter that belongs to homes (not shops on a residential road).
  const homes = tile.landcover
    .filter((feature) => feature.class === 'residential')
    .flatMap((feature) => feature.polygons)
    .map((polygon) => ({ polygon, bounds: polygonBounds(polygon) }));
  const residential = (x: number, z: number): boolean => {
    const u = x / context.tileSize,
      v = z / context.tileSize;
    return homes.some(
      ({ polygon, bounds }) =>
        u >= bounds[0] &&
        u <= bounds[2] &&
        v >= bounds[1] &&
        v <= bounds[3] &&
        pointInPolygon([u, v], polygon),
    );
  };
  // Major roads first: where a dense tile runs out of detail budget, the side streets furnished
  // last go without some sidewalk and paint, not the arterials.
  const byImportance = network.roads
    .map((road, order) => ({ road, order, rank: roadImportance(road) }))
    .sort((a, b) => a.rank - b.rank || a.order - b.order)
    .map(({ road }) => road);
  const placeOf = new Map(byImportance.map((road, place) => [road, place]));
  /**
   * What cuts a quad of a road off the ground out of the roads it meets there on the level: its
   * paving and paint out of those more important, so that a junction has one of each, and what
   * lines it (shoulder, curb, sidewalk) or is a footway out of them all.
   */
  const levelClip = (
    road: SurfaceRoad,
    lining: boolean,
    overlap = 0,
  ): ((points: readonly TerrainSemanticPoint[]) => TerrainSemanticPoint[][]) | undefined => {
    if (!detailed || !bridgeProfiles.has(road)) return undefined;
    const place = placeOf.get(road) as number;
    const all = lining || road.kind === 'path';
    return (points) =>
      network.clipLevel(
        points,
        road,
        heightOnRoad,
        (other) => all || (placeOf.get(other) as number) < place,
        overlap,
      );
  };
  const band = (
    builder: TerrainSurfaceMeshBuilder,
    road: SurfaceRoad,
    spec: TerrainLineBand,
    filter?: (points: readonly TerrainSemanticPoint[], distance: number) => boolean,
  ): void => {
    if (remaining <= parkingReserve) return;
    const clip = levelClip(road, builder === edges);
    remaining -= appendTerrainLineBand(builder, road.path, spec, {
      ...(clip ? { clip } : {}),
      maxElements: Math.max(0, remaining - parkingReserve),
      spacing: 3,
      filter,
      // Markings fade into the stretch of road they lie on, at its tone.
      ...(spec.surface === TERRAIN_SURFACE_KIND.paint && spec.beneath === roadBeneath
        ? { tone: toneFor(road) }
        : spec.surface === TERRAIN_SURFACE_KIND.dirt && !road.feature.bridge
          ? { tone: woodsTone }
          : {}),
      ...(bridgeProfiles.has(road)
        ? { heightAt: bridgeProfiles.get(road), followGrid: !road.feature.bridge }
        : {}),
    });
  };
  // Mapped paved areas and other roads (with their sidewalks), so a sidewalk whose lawn side runs
  // over one keeps that edge clean.
  const pavedAreas = tile.landcover
    .filter((feature) => areaKind(feature.class, feature.subclass) !== undefined)
    .flatMap((feature) => feature.polygons)
    .map((polygon) => ({ polygon, bounds: polygonBounds(polygon) }));
  const overPaving = (x: number, z: number, road: SurfaceRoad): boolean => {
    // Another road's carriageway or, at a corner, its own sidewalks.
    if (network.occupied(x, z, style.sidewalkWidth + 0.5, road, true)) return true;
    const u = x / context.tileSize,
      v = z / context.tileSize;
    return pavedAreas.some(
      ({ polygon, bounds }) =>
        u >= bounds[0] &&
        u <= bounds[2] &&
        v >= bounds[1] &&
        v <= bounds[3] &&
        pointInPolygon([u, v], polygon),
    );
  };
  // Street trees, planted by worldgen from the same plan (street-trees.ts): utility poles,
  // mailboxes, bins and curbside cars keep clear of their sites.
  const treeCells = new Map<string, number[]>();
  if (detailed && style.streetlights && details.streetTrees !== false)
    for (const site of planStreetTrees(
      tile,
      {
        tileSize: context.tileSize,
        origin: context.origin,
        metersPerUnit: context.descriptor?.metersPerUnit ?? 1,
      },
      { sidewalkWidth: style.sidewalkWidth, roadWidthScale: style.roadWidthScale },
    )) {
      const key = `${Math.floor(site.x / TREE_CELL)}/${Math.floor(site.z / TREE_CELL)}`;
      const cell = treeCells.get(key);
      if (cell) cell.push(site.x, site.z);
      else treeCells.set(key, [site.x, site.z]);
    }
  /** Whether a street tree stands within `radius` (at most TREE_CELL) of a tile-local point. */
  const treeNear = (x: number, z: number, radius: number): boolean => {
    if (treeCells.size === 0) return false;
    const cx = Math.floor(x / TREE_CELL),
      cz = Math.floor(z / TREE_CELL);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const cell = treeCells.get(`${cx + i}/${cz + j}`);
        if (!cell) continue;
        for (let k = 0; k < cell.length; k += 2) {
          const ex = (cell[k] as number) - x,
            ez = (cell[k + 1] as number) - z;
          if (ex * ex + ez * ez < radius * radius) return true;
        }
      }
    return false;
  };
  // Hydrants placed so far (tile-local): no car parks in front of one.
  const hydrants: [number, number][] = [];
  // Curbside parking (curb-parking.ts): cars along one curb of built-up residential streets,
  // the curb ambient traffic leaves free. Cars only, from the region's fleet, in its colors.
  const curbFleet = parkedVehicles.filter(
    ({ spec }) =>
      spec.width > PARKED_TWO_WHEELER_WIDTH &&
      spec.width <= CURB_CAR_WIDTH &&
      spec.length <= 5.6 &&
      spec.height <= 2.3,
  );
  const curbParked =
    detailed && style.parkedCars && details.curbParking !== false && curbFleet.length > 0;
  const maxCurbCars = details.maxCurbCarsPerTile ?? maxFixtures * 2;
  const curbOccupancy = details.curbParkingOccupancy ?? 0.45;
  // Every car the occupancy parks, with its rank: where a tile has more than its budget, the
  // lowest ranks stay, an even thinning across all its streets (as a lower occupancy would give),
  // not the streets furnished first. So a lower quality keeps a subset of a higher one's cars.
  const curbCandidates: { car: VehiclePlacement; rank: number; x: number; z: number }[] = [];
  const drivingHand = side;
  // Stops, crossings, signals and hydrants mapped as points keep their curb clear.
  const curbKeepClear = (tile.pois ?? []).flatMap((poi) => {
    const kind = poi.subclass ?? poi.class;
    const reach =
      kind === 'bus_stop' || poi.class === 'bus_stop'
        ? 15
        : kind === 'crossing' || kind === 'traffic_signals'
          ? 9
          : kind === 'fire_hydrant'
            ? 5
            : 0;
    return reach > 0
      ? [{ x: poi.point[0] * context.tileSize, z: poi.point[1] * context.tileSize, reach }]
      : [];
  });
  // Per grouped feature, its joined lines: the points each holds and the curb it parks along.
  const joinedSides = new Map<
    TerrainTransportationFeature,
    { keys: Set<string>; side: -1 | 0 | 1 }[]
  >();
  const pointKey = (p: TerrainSemanticPoint): string =>
    `${Math.round(p[0] * 100)}/${Math.round(p[1] * 100)}`;
  /**
   * The curb a road piece parks along (1 right of its line, -1 left), or 0. The whole joined
   * line it was cut from must agree on the side, as every ambient edge cut from it then does.
   */
  const curbSideOf = (road: SurfaceRoad): -1 | 0 | 1 => {
    let lines = joinedSides.get(road.feature);
    if (lines === undefined) {
      lines = joinTerrainLines(road.feature.lines, road.feature.oneway === true).map((line) => {
        const points = line.map(
          (p): TerrainSemanticPoint => [p[0] * context.tileSize, p[1] * context.tileSize],
        );
        return {
          keys: new Set(points.map(pointKey)),
          side: curbParkingLineSide(points, road.feature.name),
        };
      });
      joinedSides.set(road.feature, lines);
    }
    const first = road.path.points[0];
    const last = road.path.points.at(-1);
    if (first === undefined || last === undefined) return 0;
    const line = lines.find(
      (entry) => entry.keys.has(pointKey(first)) && entry.keys.has(pointKey(last)),
    );
    return line === undefined || line.side === 0
      ? 0
      : curbParkingLineSide(road.path.points, road.feature.name);
  };
  /** Whether a mapped footway crosses the street (not runs beside it) within `reach` of a point. */
  const footwayAcross = (x: number, z: number, dx: number, dz: number, reach: number): boolean => {
    for (const other of network.roadsWithin(x, z, (r) => r.width / 2 + reach)) {
      if (other.kind !== 'path') continue;
      const points = other.path.points;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1] as TerrainSemanticPoint,
          b = points[i] as TerrainSemanticPoint;
        const sx = b[0] - a[0],
          sz = b[1] - a[1];
        const length = Math.sqrt(sx * sx + sz * sz);
        if (length < 0.1) continue;
        const t = Math.max(0, Math.min(1, ((x - a[0]) * sx + (z - a[1]) * sz) / (length * length)));
        const ex = a[0] + sx * t - x,
          ez = a[1] + sz * t - z;
        if (
          Math.sqrt(ex * ex + ez * ez) < other.width / 2 + reach &&
          Math.abs((sx * dx + sz * dz) / length) < 0.86
        )
          return true;
      }
    }
    return false;
  };
  /** Park cars along a street's parking curbs, where its frontage is built up. */
  const parkAlongCurbs = (road: SurfaceRoad): void => {
    if (road.kind !== 'street' || road.unpaved || road.alley || bridgeProfiles.has(road)) return;
    const curbs = curbParkingCurbs(road.feature, road.width);
    if (curbs === 0) return;
    if (curbs === 2) {
      parkAlongCurb(road, 1);
      parkAlongCurb(road, -1);
      return;
    }
    const side = curbSideOf(road);
    if (side !== 0) parkAlongCurb(road, side);
  };
  const parkAlongCurb = (road: SurfaceRoad, side: -1 | 1): void => {
    // Cars face the way traffic runs beside them: along the line on a one-way street, else
    // along it at the driving side's curb and against it at the other.
    const facing = road.feature.oneway === true ? 1 : side * drivingHand;
    const first = road.path.points[0] ?? [0, 0];
    const surfaceAt = (x: number, z: number): number =>
      pavement.groundHeight(x, z) + road.elevation + road.stack;
    for (
      let d = 8 + hash(first[0] - 3.1, first[1] + 8.3) * 3;
      d < road.path.length - 8 && curbCandidates.length < CURB_CANDIDATES;
      d += CURB_SLOT
    ) {
      if (!builtAt(road, d) || nearJunction(road, d, 12)) continue;
      const slot = sampleTerrainLine(road.path, d, side * (road.width / 2 - 1.2));
      const px = context.origin[0] + slot.x,
        pz = context.origin[1] + slot.z;
      // Fuller on some blocks than others, about the occupancy.
      const block = hash(Math.floor(px / 60) * 7.1 + 0.3, Math.floor(pz / 60) * 3.3 - 0.7);
      const taken = curbOccupancy * (0.55 + block * 0.9);
      const draw = hash(px * 0.37 + 5.1, pz * 0.71 - 2.3);
      if (!(draw < taken)) continue;
      if (!inTile(slot.x, slot.z) || blocked(slot.x, slot.z)) continue;
      // Driveways, alleys and streets meeting the curb, and footways crossing the street.
      const kerb = sampleTerrainLine(road.path, d, side * (road.width / 2 + 0.6));
      if (network.occupied(kerb.x, kerb.z, 3.2, road)) continue;
      if (footwayAcross(slot.x, slot.z, slot.dx, slot.dz, 3)) continue;
      if (treeNear(kerb.x, kerb.z, 1.2)) continue;
      if (curbKeepClear.some((c) => (c.x - slot.x) ** 2 + (c.z - slot.z) ** 2 < c.reach ** 2))
        continue;
      const vehicle = pickParkedVehicle(curbFleet, hash(px + 19.7, pz - 37.1));
      if (!vehicle) continue;
      const spec = vehicle.spec;
      // Snug to the curb, its outer side CURB_GAP off the curb face, and a little off the
      // slot's middle along the street.
      const p = sampleTerrainLine(
        road.path,
        d + (hash(pz - 1.3, px + 2.9) - 0.5) * 0.8,
        side * (road.width / 2 - CURB_GAP - spec.width / 2),
      );
      const yaw =
        Math.atan2(p.dx * facing, p.dz * facing) + (hash(px - 4.4, pz + 6.6) - 0.5) * 0.04;
      const heights = [spec.wheelbase / 2, -spec.wheelbase / 2].flatMap((wheelZ) =>
        [-spec.wheelTrack / 2, spec.wheelTrack / 2].map((wheelX) =>
          surfaceAt(
            p.x + Math.cos(yaw) * wheelX + Math.sin(yaw) * wheelZ,
            p.z - Math.sin(yaw) * wheelX + Math.cos(yaw) * wheelZ,
          ),
        ),
      );
      const [fl, fr, rl, rr] = heights as [number, number, number, number];
      const palette = vehicle.colors?.length
        ? vehicle.colors
        : ['#b7c0c5', '#566d82', '#914c40', '#e0dccc', '#3e4b50', '#8d989b'];
      const wx = context.origin[0] + p.x,
        wz = context.origin[1] + p.z;
      curbCandidates.push({
        car: {
          id: `parked-car:curb:${Math.round(wx * 10)}:${Math.round(wz * 10)}`,
          kind: vehicle.id,
          color: palette[Math.floor(hash(wx * 1.1, wz * 0.9) * 79) % palette.length] as string,
          spec,
          position: [wx, (fl + fr + rl + rr) / 4, wz],
          yaw,
          pitch: Math.atan2((rl + rr - fl - fr) / 2, spec.wheelbase),
          roll: spec.wheelTrack > 0 ? Math.atan2((fr + rr - fl - rl) / 2, spec.wheelTrack) : 0,
        },
        rank: draw / taken,
        x: slot.x,
        z: slot.z,
      });
    }
  };
  /**
   * The curbside cars the tile keeps: clear of every hydrant (placed street by street, so known
   * only once all are furnished), then the lowest ranks within the budget, in placement order.
   */
  const keepCurbCars = (): VehiclePlacement[] => {
    const clear = curbCandidates.filter(
      ({ x, z }) => !hydrants.some(([hx, hz]) => (hx - x) ** 2 + (hz - z) ** 2 < 25),
    );
    if (clear.length <= maxCurbCars) return clear.map(({ car }) => car);
    const cut = clear
      .map(({ rank }, i) => ({ rank, i }))
      .sort((a, b) => a.rank - b.rank || a.i - b.i)
      .slice(0, maxCurbCars);
    const kept = new Set(cut.map(({ i }) => i));
    return clear.filter((_, i) => kept.has(i)).map(({ car }) => car);
  };
  // Turning circles: plain asphalt (no lanes, so no wheel tracks, covers or gutters), a hair
  // under the street so the two never fight where the circle overlaps the street's end, and
  // under a parking lot's 0.3 m too: at 2 cm under the street a circle lay in the lot's plane.
  for (const circle of network.turningCircles) {
    const start = roads.vertexCount;
    const color = new THREE.Color(style.road).multiplyScalar(
      toneFor(circle.road)(circle.center[0], circle.center[1]),
    );
    const ring = circle.outline;
    for (let i = 0; i < ring.length; i++)
      roads.polygon(
        [
          circle.center,
          ring[i] as TerrainSemanticPoint,
          ring[(i + 1) % ring.length] as TerrainSemanticPoint,
        ],
        color,
        circle.road.elevation + circle.road.stack - 0.025,
      );
    roads.surfaceSince(start, TERRAIN_SURFACE_KIND.road, () => [0, 60], 127);
  }
  for (const road of byImportance) {
    stats.roads++;
    // Railways draw their own beds, rails and equipment (appendTerrainRailways, below).
    if (road.kind === 'rail') continue;
    const elevation = (bridgeProfiles.has(road) ? 0 : road.elevation) + road.stack;
    // Frayed edges show the ground beneath, so a deck keeps its edges whole.
    const grounded = !bridgeProfiles.has(road) && !road.feature.bridge;
    // Footways are cut away under streets; any road sharing its stacking level with roads
    // placed before it (`SurfaceRoad.under`) under those.
    const path = road.kind === 'path' && !road.feature.bridge;
    const under = road.under !== undefined;
    const clipFor = (
      lining: boolean,
    ): { clip?: (points: readonly TerrainSemanticPoint[]) => TerrainSemanticPoint[][] } => {
      const level = levelClip(road, lining, lining || road.kind === 'path' ? 0 : PAVING_OVERLAP);
      if (!path && !under && !level) return {};
      return {
        clip: (points) =>
          (path ? network.clipPath(points, road) : [[...points]])
            .flatMap((piece) => (under ? network.clipUnder(piece, road) : [piece]))
            .flatMap((piece) => (level ? level(piece) : [piece])),
      };
    };
    // A dirt track is earth-coloured and rutted (below). A footpath over bare ground is a trail
    // of trodden earth (trails.ts); one of gravel keeps the path's colour, without its slabs.
    const track = isTrackTransport(road.feature);
    const color =
      road.unpaved && (track || road.kind !== 'path')
        ? style.dirt
        : road.kind !== 'path'
          ? style.road
          : road.unpaved && EARTHEN.test(road.feature.surface ?? '')
            ? (style.trail ?? style.path)
            : style.path;
    // Mapped footways are mostly poured concrete: slabs along the path, like a sidewalk.
    const surface = road.unpaved
      ? TERRAIN_SURFACE_KIND.dirt
      : road.kind === 'path'
        ? TERRAIN_SURFACE_KIND.sidewalk
        : TERRAIN_SURFACE_KIND.road;
    appendTerrainLineBand(
      roads,
      road.path,
      {
        width: road.width,
        color,
        elevation,
        surface,
        // A service road is one lane, worn by wheels down its middle.
        ...(surface === TERRAIN_SURFACE_KIND.road
          ? {
              lanes: road.kind === 'service' ? 1 : laneCount(road),
              wear: wearOf(road),
            }
          : {}),
        // Footpaths and dirt roads meet the ground directly on both sides.
        ...(surface !== TERRAIN_SURFACE_KIND.road && grounded ? { fray: 'both' as const } : {}),
      },
      {
        spacing: detailed ? 6 : 16,
        ...clipFor(false),
        heightAt: bridgeProfiles.get(road),
        followGrid: !road.feature.bridge,
        ...(surface === TERRAIN_SURFACE_KIND.road
          ? { tone: toneFor(road) }
          : road.unpaved && grounded
            ? { tone: woodsTone }
            : {}),
      },
    );
    // Draw only the exposed shoulder edges, avoiding a second sheet beneath the asphalt. They
    // are a few decimeters wide: below a pixel on coarser tiles, which are kilometers away, yet
    // draped segment by segment they were most of those tiles' memory.
    const shoulderWidth = shoulder(road);
    // A dirt track or trail has none: its verges are the field or forest floor its frayed edges meet.
    if (detailed && !(road.unpaved && road.kind === 'path'))
      for (const sign of [-1, 1])
        appendTerrainLineBand(
          edges,
          road.path,
          {
            width: shoulderWidth,
            offset: sign * (road.width / 2 + shoulderWidth / 2),
            color: road.kind === 'motorway' ? style.road : style.shoulder,
            elevation: elevation - 0.04,
            surface: road.unpaved ? TERRAIN_SURFACE_KIND.dirt : TERRAIN_SURFACE_KIND.shoulder,
            ...(grounded ? { fray: 'outer' as const } : {}),
          },
          {
            spacing: 6,
            ...clipFor(true),
            heightAt: bridgeProfiles.get(road),
            followGrid: !road.feature.bridge,
            // A freeway's paved shoulder is resurfaced with its lanes.
            ...(road.kind === 'motorway' && !road.unpaved ? { tone: toneFor(road) } : {}),
          },
        );
    if (!detailed) continue;
    // Lit urban blocks get regular fixtures between intersections, including long roads with
    // no junctions in the tile. Respect explicit unlit roads and omit bridges/tunnels here.
    if (
      style.streetlights &&
      grounded &&
      !road.feature.tunnel &&
      !road.unpaved &&
      sidewalked(road) &&
      road.feature.tags?.lit !== 'no'
    ) {
      for (
        let d = 18;
        d < road.path.length - 12 && streetLights.length < Math.floor(maxStreetlights * 0.65);
        d += 28
      ) {
        const side = Math.floor(d / 28) % 2 === 0 ? 1 : -1;
        const p = sampleTerrainLine(road.path, d, side * (road.width / 2 + 0.7));
        // Past a cycle track along the curb, which is no place for a post.
        [p.x, p.z] = network.offCycleways(p.x, p.z, Math.atan2(side * p.dx, -side * p.dz));
        if (
          !sidewalkAt(road, d) ||
          !inTile(p.x, p.z) ||
          blocked(p.x, p.z) ||
          network.occupied(p.x, p.z, 0.4, road)
        )
          continue;
        if (
          details.preferMappedProps &&
          (tile.pois ?? []).some(
            (poi) =>
              poi.class === 'street_lamp' &&
              hypot2(poi.point[0] * context.tileSize - p.x, poi.point[1] * context.tileSize - p.z) <
                18,
          )
        )
          continue;
        const ground =
          context.heightfield.sampleHeight(context.origin[0] + p.x, context.origin[1] + p.z) +
          elevation;
        // Toward the road: the arm, where there is one, reaches over it.
        if (
          streetLamp(
            p.x,
            p.z,
            ground,
            side * p.dz,
            -side * p.dx,
            mastArmRoad(road),
            Math.max(0.5, elevation + 0.06),
          )
        )
          stats.streetlights++;
      }
    }
    if (sidewalked(road)) {
      const clear = (points: readonly TerrainSemanticPoint[], distance: number): boolean =>
        sidewalkAt(road, distance) &&
        points.every((p) => !network.occupied(p[0], p[1], 0.25, road) && !blocked(p[0], p[1]));
      for (const sign of [-1, 1]) {
        const start = edges.vertexCount;
        const mapped = mappedSidewalk(road, sign);
        band(
          edges,
          road,
          {
            width: style.sidewalkWidth,
            offset: sign * (road.width / 2 + style.sidewalkWidth / 2 + 0.18),
            color: style.sidewalk,
            elevation: elevation + 0.13,
            surface: TERRAIN_SURFACE_KIND.sidewalk,
            fray: 'outer',
          },
          // A sidewalk mapped as its own way beside the street replaces this one (the curb
          // stays), leaving the planting strip between them.
          (points, distance) =>
            mapped[Math.round(distance / MAPPED_WALK_STATION)] !== 1 && clear(points, distance),
        );
        // Where a driveway, footway or paved lot crosses its lawn side, that edge meets paving.
        edges.unfraySince(start, (x, z) => !overPaving(x, z, road));
        band(
          edges,
          road,
          {
            width: 0.22,
            offset: sign * (road.width / 2 + 0.11),
            color: style.curb,
            elevation: elevation + 0.15,
            surface: TERRAIN_SURFACE_KIND.curb,
            // The curb's face, down to the road surface.
            riser: 0.15,
          },
          clear,
        );
      }
      if (style.streetlights && detailed) {
        // Street furniture, fixed per road: utility poles carrying a pair of lines on one side,
        // just behind the sidewalk, and the odd hydrant at the other curb.
        const first = road.path.points[0] ?? [0, 0];
        const side = hash(first[0], first[1]) < 0.5 ? -1 : 1;
        const free = (x: number, z: number): boolean =>
          inTile(x, z) &&
          !blocked(x, z) &&
          !network.occupied(x, z, 1.2, road) &&
          !network.onCycleway(x, z, 0.5);
        const groundAt = (x: number, z: number): number =>
          context.heightfield.sampleHeight(context.origin[0] + x, context.origin[1] + z);
        let previous: Crossarm | undefined;
        const back = road.width / 2 + style.sidewalkWidth + 0.8;
        const overheadUtilities =
          !road.feature.bridge &&
          !road.feature.tunnel &&
          road.feature.tags?.location !== 'underground' &&
          road.feature.tags?.power !== 'cable' &&
          ['residential', 'unclassified', 'tertiary', 'living_street'].includes(
            road.feature.subclass ?? road.feature.class,
          ) &&
          !tile.buildings.some(
            (building) =>
              (building.height ?? (building.levels ?? 0) * 3) > 25 &&
              building.polygons.some((polygon) => {
                const bounds = polygonBounds(polygon);
                return (
                  hypot2(
                    ((bounds[0] + bounds[2]) * context.tileSize) / 2 - first[0],
                    ((bounds[1] + bounds[3]) * context.tileSize) / 2 - first[1],
                  ) < 120
                );
              }),
          );
        for (
          let d = 10 + hash(first[1], first[0]) * 14;
          overheadUtilities && d < road.path.length - 10 && furniture + 4 <= maxFurniture;
          d += 38
        ) {
          let p = sampleTerrainLine(road.path, d, side * back);
          // A pole stands in the gap between two street trees, not in a crown.
          for (const step of [0, 1.5, -1.5, 3, -3, 4.5, -4.5]) {
            const q = step === 0 ? p : sampleTerrainLine(road.path, d + step, side * back);
            if (!treeNear(q.x, q.z, 2.5)) {
              p = q;
              break;
            }
            if (step === -4.5) p = q;
          }
          if (!sidewalkAt(road, d) || !free(p.x, p.z) || treeNear(p.x, p.z, 2.5)) {
            previous = undefined;
            continue;
          }
          const ground = groundAt(p.x, p.z);
          const top = ground + 9;
          // Never up through a deck; nor are lines strung through one between two poles.
          if (deckThrough(p.x, p.z, ground + 0.5, top + 0.2)) {
            previous = undefined;
            continue;
          }
          const along = Math.atan2(p.dx, p.dz);
          const across = Math.atan2(-p.dz, p.dx);
          const y = top - 0.45;
          fixtures.push(
            {
              x: p.x,
              z: p.z,
              y: ground + 4.5,
              yaw: along,
              size: [0.26, 9, 0.26],
              color: '#6e5b45',
            },
            { x: p.x, z: p.z, y, yaw: across, size: [0.1, 0.1, 1.7], color: '#5f4f3d' },
          );
          furniture += 2;
          stats.streetFurniture++;
          // Both spans at a bend share the same pins on this pole's own crossarm.
          const pin = (offset: number): Pin => [p.x - p.dz * offset, y, p.z + p.dx * offset];
          const arm: Crossarm = [pin(-0.65), pin(0.65)];
          if (previous && clearsDeck(previous[0], arm[0]) && clearsDeck(previous[1], arm[1])) {
            spans.push([previous, arm]);
            furniture += 2;
          }
          previous = arm;
        }
        const curb = road.width / 2 + 0.55;
        for (
          let d = 14 + hash(first[0] + 7, first[1]) * 40;
          d < road.path.length - 14 && furniture + 2 <= maxFurniture;
          d += 95
        ) {
          const p = sampleTerrainLine(road.path, d, -side * curb);
          if (!sidewalkAt(road, d) || !free(p.x, p.z)) continue;
          const y = groundAt(p.x, p.z) + elevation + 0.13;
          fixtures.push(
            { x: p.x, z: p.z, y: y + 0.3, yaw: 0, size: [0.26, 0.6, 0.26], color: '#b3362b' },
            { x: p.x, z: p.z, y: y + 0.65, yaw: 0, size: [0.2, 0.1, 0.2], color: '#9c2c23' },
          );
          furniture += 2;
          stats.streetFurniture++;
          hydrants.push([p.x, p.z]);
        }
        if (road.feature.subclass === 'residential') {
          // A mailbox on a post just behind the sidewalk about once a lot, on both sides, and
          // beside some of them a pair of wheelie bins put out for collection.
          const behind = road.width / 2 + style.sidewalkWidth + 0.45;
          for (const lot of [-1, 1]) {
            for (
              let d = 6 + hash(first[0] + lot * 3, first[1] - 5) * 18;
              d < road.path.length - 6 && clutter + 12 <= maxClutter;
              d += 22 + hash(first[1] + d, first[0] - lot) * 8
            ) {
              const p = sampleTerrainLine(road.path, d, lot * behind);
              if (
                !sidewalkAt(road, d) ||
                !free(p.x, p.z) ||
                !residential(p.x, p.z) ||
                treeNear(p.x, p.z, 1.4)
              )
                continue;
              const ground = groundAt(p.x, p.z);
              const across = Math.atan2(-p.dz, p.dx);
              const pick = hash(p.x + context.origin[0], p.z + context.origin[1]);
              const [body, door] = (
                [
                  ['#262829', '#55595b'],
                  ['#4c5054', '#7a7f82'],
                  ['#e2e0da', '#b9b6ae'],
                  ['#2f4a3a', '#5b6f62'],
                ] as const
              )[Math.floor(pick * 97) % 4] as readonly [string, string];
              // The box's long axis runs toward the street: its door faces the curb, an arched
              // top steps in above it, and a red flag stands on its side.
              fixtures.push(
                {
                  x: p.x,
                  z: p.z,
                  y: ground + 0.52,
                  yaw: across,
                  size: [0.09, 1.04, 0.09],
                  color: pick < 0.5 ? '#e6e2d8' : '#5b4a3a',
                },
                // The post's mounting board, then the box: straight sides under a vaulted top
                // stepped in four courses, so it reads as a mailbox rather than a crate.
                {
                  x: p.x,
                  z: p.z,
                  y: ground + 1.03,
                  yaw: across,
                  size: [0.24, 0.025, 0.5],
                  color: pick < 0.5 ? '#e6e2d8' : '#5b4a3a',
                },
                ...(
                  [
                    [0.2, 0.12, 1.102],
                    [0.19, 0.04, 1.182],
                    [0.16, 0.035, 1.219],
                    [0.11, 0.03, 1.251],
                    [0.05, 0.015, 1.273],
                  ] as const
                ).map(([wide, tall, y]) => ({
                  x: p.x,
                  z: p.z,
                  y: ground + y,
                  yaw: across,
                  size: [wide, tall, 0.48] as [number, number, number],
                  color: body,
                })),
                {
                  x: p.x + lot * p.dz * 0.245,
                  z: p.z - lot * p.dx * 0.245,
                  y: ground + 1.13,
                  yaw: across,
                  size: [0.17, 0.17, 0.012],
                  color: door,
                },
                {
                  x: p.x + lot * p.dz * 0.252,
                  z: p.z - lot * p.dx * 0.252,
                  y: ground + 1.19,
                  yaw: across,
                  size: [0.04, 0.02, 0.012],
                  color: '#9a9a96',
                },
                {
                  x: p.x + p.dx * 0.11,
                  z: p.z + p.dz * 0.11,
                  y: ground + 1.27,
                  yaw: across,
                  size: [0.012, 0.2, 0.035],
                  color: '#b8322a',
                },
              );
              clutter += 10;
              stats.streetFurniture++;
              if (pick < 0.3) {
                const along = Math.atan2(p.dx, p.dz);
                for (const [step, color] of [
                  [0.95, '#3d6342'],
                  [1.7, pick < 0.15 ? '#2e5785' : '#55595c'],
                ] as const) {
                  const q = sampleTerrainLine(road.path, d + step * lot, lot * behind);
                  if (!free(q.x, q.z) || treeNear(q.x, q.z, 1.2)) continue;
                  fixtures.push({
                    x: q.x,
                    z: q.z,
                    y: groundAt(q.x, q.z) + 0.52,
                    yaw: along,
                    size: [0.6, 1.04, 0.72],
                    color,
                  });
                  clutter++;
                }
              }
            }
          }
        }
      }
    }
    if (curbParked && maxCurbCars > 0) parkAlongCurbs(road);
    // Wheel ruts down dirt roads and tracks, never a footpath.
    if (road.unpaved && style.id !== 'minimal' && (road.kind !== 'path' || track)) {
      for (const offset of [-road.width * 0.24, road.width * 0.24]) {
        band(marks, road, {
          width: 0.48,
          offset,
          color: '#8c795b',
          elevation: elevation + 0.025,
          surface: TERRAIN_SURFACE_KIND.dirt,
          ...(grounded ? { fray: 'both' as const } : {}),
        });
      }
      continue;
    }
    if (!style.markings || road.kind === 'path' || road.kind === 'service') continue;
    // Markings after US practice (MUTCD), in the region's center-line color. Yellow separates
    // opposing traffic, white the lanes going one way; broken lines may be crossed, solid not.
    const link = isSurfaceLink(road);
    const oneway = road.feature.oneway === true;
    const category = road.feature.subclass ?? road.feature.class;
    const minor = /^(residential|living_street)$/.test(category);
    const urban = urbanRoad(road);
    const ends = lineEnds.get(road);
    // The junctions on this road's layer, once per road: the others never hold its paint back.
    // Every paint quad asked every junction in the tile, through closures made for each of them.
    const layer = road.feature.layer ?? 0;
    const layerJunctions = network.junctions.filter((node) => node.layer === layer);
    const clearJunction = (points: readonly TerrainSemanticPoint[], distance: number): boolean => {
      if (road.feature.bridge === true) return true;
      for (let n = 0; n < layerJunctions.length; n++) {
        const node = layerJunctions[n] as SurfaceJunction;
        const end = ends?.get(node);
        if (end?.through) continue;
        // A junction this road only passes near keeps clear of its whole core.
        const clear = end?.clear;
        for (let c = 0; c < node.cores.length; c++) {
          const core = node.cores[c] as SurfaceJunction['cores'][number];
          for (let i = 0; i < points.length; i++) {
            const p = points[i] as TerrainSemanticPoint;
            if (hypot2(p[0] - core.x, p[1] - core.z) < (clear ?? core.radius + 0.5)) return false;
          }
        }
        const held = end?.held;
        if (held === undefined) continue;
        for (let h = 0; h < held.length; h++) {
          const arm = held[h] as (typeof held)[number];
          const out = (distance - arm.distance) * arm.outward;
          if (out > -arm.inside && out < arm.reach) return false;
        }
      }
      return true;
    };
    const unmerged = (points: readonly TerrainSemanticPoint[]): boolean => {
      for (let i = 0; i < points.length; i++) {
        const p = points[i] as TerrainSemanticPoint;
        if (covered(road, p[0], p[1])) return false;
      }
      return true;
    };
    const paint = (
      line: Pick<TerrainLineBand, 'width' | 'offset' | 'color' | 'dash'>,
      filter: (points: readonly TerrainSemanticPoint[], distance: number) => boolean,
    ): void =>
      band(
        marks,
        road,
        {
          ...line,
          elevation: elevation + 0.045,
          surface: TERRAIN_SURFACE_KIND.paint,
          beneath: roadBeneath,
        },
        filter,
      );
    // Edge lines along the outside of the travel lanes: on freeways and ramps, on country roads
    // (no curb to show the edge), and on wide city arterials; residential streets have none. A
    // one-way carriageway's left edge is the center-line color.
    if (road.kind === 'motorway' || (!minor && road.width >= (urban ? 8 : 5.5))) {
      const inset = road.kind === 'motorway' ? (link ? 0.2 : 0.3) : urban ? 0.3 : 0.15;
      for (const sign of [-1, 1])
        paint(
          {
            width: EDGE_LINE_WIDTH,
            offset: sign * (road.width / 2 - inset),
            color: oneway && sign === -side ? centerColor : style.white,
          },
          (points, distance) => clearJunction(points, distance) && unmerged(points),
        );
    }
    if (road.width < 5.5 || (link && road.feature.lanes === undefined)) continue;
    const lanes = laneCount(road);
    const laneWidth = road.width / lanes;
    // Center offset of each line of a double line.
    const pair = (LINE_WIDTH + DOUBLE_LINE_GAP) / 2;
    const turnLane = !oneway && lanes >= 3 && lanes % 2 === 1;
    // A residential street has no center line unless it is mapped with lanes.
    const unlined = minor && road.feature.lanes === undefined;
    if (!oneway && !link && turnLane) {
      // A two-way left-turn lane down the middle: each of its edges solid on the outside and
      // broken on the inside, toward the turn lane.
      for (const sign of [-1, 1]) {
        const edge = (sign * laneWidth) / 2;
        paint({ width: LINE_WIDTH, offset: edge + sign * pair, color: centerColor }, clearJunction);
        paint(
          { width: LINE_WIDTH, offset: edge - sign * pair, color: centerColor, dash: BROKEN_LINE },
          clearJunction,
        );
      }
    } else if (!oneway && !link && !unlined) {
      // Double solid on multilane roads and city arterials; on a two-lane country road broken
      // where passing is allowed and double where it is not; otherwise a single broken line.
      const arterial = /^(trunk|primary|secondary|tertiary)/.test(category);
      const zones = !urban && lanes === 2 ? passingZones(road) : undefined;
      const passing = (distance: number): boolean =>
        zones !== undefined
          ? zones[Math.round(Math.max(0, distance) / PASSING_STATION)] === 1
          : !(lanes >= 4 || (urban && arterial) || road.kind === 'motorway');
      for (const sign of [-1, 1])
        paint(
          { width: LINE_WIDTH, offset: sign * pair, color: centerColor },
          (points, distance) => clearJunction(points, distance) && !passing(distance),
        );
      paint(
        { width: LINE_WIDTH, offset: 0, color: centerColor, dash: BROKEN_LINE },
        (points, distance) => clearJunction(points, distance) && passing(distance),
      );
    }
    // Lane lines between lanes going the same way: broken, but solid over the last 30 m into a
    // signal, where changing lanes is discouraged.
    if (laneWidth >= 2.5 && (oneway || !unlined))
      for (let lane = 1; lane < Math.min(12, lanes); lane++) {
        if (!oneway && (lane === lanes / 2 || (turnLane && Math.abs(lane - lanes / 2) < 1)))
          continue;
        const offset = -road.width / 2 + laneWidth * lane;
        paint(
          { width: LINE_WIDTH, offset, color: style.white, dash: BROKEN_LINE },
          (points, distance) =>
            clearJunction(points, distance) &&
            unmerged(points) &&
            !nearJunction(road, distance, 30, true),
        );
        paint(
          { width: LINE_WIDTH, offset, color: style.white },
          (points, distance) =>
            clearJunction(points, distance) &&
            unmerged(points) &&
            nearJunction(road, distance, 30, true),
        );
      }
  }

  const rectangle = (
    x: number,
    z: number,
    dx: number,
    dz: number,
    width: number,
    length: number,
  ): TerrainSemanticPoint[] => [
    [x - (dx * length) / 2 - (dz * width) / 2, z - (dz * length) / 2 + (dx * width) / 2],
    [x + (dx * length) / 2 - (dz * width) / 2, z + (dz * length) / 2 + (dx * width) / 2],
    [x + (dx * length) / 2 + (dz * width) / 2, z + (dz * length) / 2 - (dx * width) / 2],
    [x - (dx * length) / 2 + (dz * width) / 2, z - (dz * length) / 2 - (dx * width) / 2],
  ];

  const white = new THREE.Color(style.white);
  /**
   * A road mark's `stroke` is its narrowest dimension, meters: what fades it with distance, into
   * the road at the tone of the stretch it lies on.
   */
  const paintPolygon = (
    points: readonly TerrainSemanticPoint[],
    lift: number,
    stroke: number,
  ): void => {
    const start = marks.vertexCount;
    let cx = 0,
      cz = 0;
    for (const p of points) {
      cx += p[0] / points.length;
      cz += p[1] / points.length;
    }
    marks.polygon(points, white, lift);
    marks.surfaceSince(
      start,
      TERRAIN_SURFACE_KIND.paint,
      undefined,
      stroke,
      0,
      terrainPaintBeneath(roadBeneath, markTone(cx, cz)),
    );
  };
  /**
   * A lane arrow centered at (x, z), pointing along (fx, fz): straight (`turn` 0) or turning to
   * its right (1) or left (-1), from rectangles and triangles the draper takes whole.
   */
  const laneArrow = (
    x: number,
    z: number,
    fx: number,
    fz: number,
    turn: number,
    lift: number,
  ): void => {
    // Arrow-local (forward, right) to tile meters; right of travel is (-fz, fx).
    const at = (u: number, v: number): TerrainSemanticPoint => [
      x + fx * u - fz * v,
      z + fz * u + fx * v,
    ];
    if (turn === 0) {
      paintPolygon(rectangle(...at(-0.45, 0), fx, fz, 0.16, 1.5), lift, 0.16);
      paintPolygon([at(0.3, -0.3), at(1.2, 0), at(0.3, 0.3)], lift, 0.4);
      return;
    }
    paintPolygon(rectangle(...at(-0.5, 0), fx, fz, 0.16, 1.4), lift, 0.16);
    paintPolygon(rectangle(...at(0.12, turn * 0.25), -fz * turn, fx * turn, 0.16, 0.5), lift, 0.16);
    paintPolygon([at(-0.15, turn * 0.5), at(0.12, turn * 0.95), at(0.4, turn * 0.5)], lift, 0.3);
  };
  for (const node of network.junctions) {
    if (!inTile(node.x, node.z)) continue;
    // A junction on roads climbing to a deck stands off the ground: its paint is draped on the
    // ground and its lamps and masts stand there, under the road. Aurora Avenue's carriageways
    // meet on an overpass approach six meters up, and a corner lamp stood through the pavement.
    if (
      node.arms.some(
        (arm) =>
          bridgeProfiles.has(arm.road) &&
          heightOnRoad(arm.road, arm.x, arm.z) >
            context.heightfield.sampleHeight(context.origin[0] + arm.x, context.origin[1] + arm.z) +
              arm.road.elevation +
              RAISED_JUNCTION,
      )
    )
      continue;
    stats.junctions++;
    const control = controls.get(node);
    if (style.crossings || style.markings)
      for (const arm of node.arms) {
        const x = arm.x,
          z = arm.z;
        markTone = toneFor(arm.road);
        const lift = arm.road.elevation + arm.road.stack + 0.055;
        const oneway = arm.road.feature.oneway === true;
        const stopped = control?.stops.has(arm) === true;
        const yielding = control?.yields.has(arm) === true;
        const crosswalk = crosswalkAt(node, arm);
        if (crosswalk) {
          // High-visibility bars, then at a signal a transverse line along each side.
          for (
            let offset = -arm.width / 2 + 0.65;
            offset < arm.width / 2 - 0.3 && remaining > 0;
            offset += 1.1
          ) {
            remaining--;
            paintPolygon(
              rectangle(x - arm.dz * offset, z + arm.dx * offset, arm.dx, arm.dz, 0.5, 2.6),
              lift,
              0.5,
            );
          }
          if (control?.signal)
            for (const along of [-1.45, 1.45])
              if (remaining-- > 0)
                paintPolygon(
                  rectangle(
                    x + arm.dx * along,
                    z + arm.dz * along,
                    arm.dx,
                    arm.dz,
                    arm.width - 0.3,
                    0.2,
                  ),
                  lift,
                  0.2,
                );
        }
        if (!style.markings || !incomingArm(arm)) continue;
        // The approach: all of a one-way arm, else the half traffic keeps to. The stop line
        // stands about 1.2 m short of a crosswalk, or at the corner where there is none.
        const approach = oneway ? arm.width : arm.width / 2;
        const ax = oneway ? 0 : (side * arm.dz * arm.width) / 4,
          az = oneway ? 0 : (-side * arm.dx * arm.width) / 4;
        const setback = crosswalk ? 2.8 : 1;
        if ((control?.signal || stopped) && remaining-- > 0)
          paintPolygon(
            rectangle(
              x + arm.dx * setback + ax,
              z + arm.dz * setback + az,
              arm.dx,
              arm.dz,
              approach - 0.7,
              0.45,
            ),
            lift,
            0.45,
          );
        else if (yielding) {
          // A yield line: a row of triangles pointing at approaching traffic ("shark teeth").
          const teeth = Math.floor((approach - 0.7) / 0.9);
          for (let i = 0; i < teeth && remaining-- > 0; i++) {
            const lateral = -((teeth - 1) * 0.9) / 2 + i * 0.9;
            const cx = x + arm.dx * setback + ax - arm.dz * lateral,
              cz = z + arm.dz * setback + az + arm.dx * lateral;
            paintPolygon(
              [
                [cx - arm.dz * 0.25, cz + arm.dx * 0.25],
                [cx + arm.dx * 0.75, cz + arm.dz * 0.75],
                [cx + arm.dz * 0.25, cz - arm.dx * 0.25],
              ],
              lift,
              0.4,
            );
          }
        }
        // Lane arrows 6 m behind a signal's stop line, on approaches of two or more lanes: the
        // lane nearest the center turns across traffic where an arm leads that way, the curb lane
        // goes straight (or turns curbside where nothing lies ahead), and lanes between go on.
        const lanes = oneway ? laneCount(arm.road) : Math.floor(laneCount(arm.road) / 2);
        if (!control?.signal || lanes < 2 || approach / lanes < 2.5 || remaining < lanes * 3)
          continue;
        const fx = -arm.dx,
          fz = -arm.dz;
        let ahead = false,
          right = false,
          left = false;
        for (const other of node.arms) {
          if (other === arm) continue;
          if (other.dx * fx + other.dz * fz > 0.7) ahead = true;
          const lateral = other.dx * -fz + other.dz * fx;
          if (lateral > 0.5) right = true;
          if (lateral < -0.5) left = true;
        }
        // Across traffic is left where traffic keeps right.
        const across = side > 0 ? left : right;
        const curbside = side > 0 ? right : left;
        const width = approach / lanes;
        for (let lane = 0; lane < lanes; lane++) {
          // Lane 0 is the curb lane; its center lies `lateral` from the arm's centerline, toward
          // the side traffic keeps to.
          const lateral = arm.width / 2 - (lane + 0.5) * width;
          const turn =
            lane === lanes - 1 && across
              ? -side
              : lane === 0 && !ahead && curbside
                ? side
                : ahead
                  ? 0
                  : undefined;
          if (turn === undefined) continue;
          remaining -= 3;
          laneArrow(
            x + arm.dx * (setback + 6) + side * arm.dz * lateral,
            z + arm.dz * (setback + 6) - side * arm.dx * lateral,
            fx,
            fz,
            turn,
            lift,
          );
        }
      }
    if (!style.streetlights && !style.trafficSignals) continue;
    const arms = sortedJunctionArms(node);
    const phaseGroups = arms.map(() => -1);
    let phaseCount = 0;
    for (const [i, arm] of arms.entries()) {
      if ((phaseGroups[i] as number) >= 0) continue;
      phaseGroups[i] = phaseCount;
      let opposite = -1;
      let bestDot = -0.7;
      for (let j = i + 1; j < arms.length; j++) {
        const other = arms[j] as (typeof arms)[number];
        const dot = arm.dx * other.dx + arm.dz * other.dz;
        if (phaseGroups[j] === -1 && dot < bestDot) {
          opposite = j;
          bestDot = dot;
        }
      }
      if (opposite >= 0) phaseGroups[opposite] = phaseCount;
      phaseCount++;
    }
    for (const corner of surfaceJunctionCorners(node, arms)) {
      if (fixtureCount >= maxFixtures) break;
      const { a, b, index: i, direction } = corner;
      const [x, z] = network.offCycleways(corner.x, corner.z, direction);
      if (!inTile(x, z) || blocked(x, z) || network.occupied(x, z, 0.4)) continue;
      const y =
        context.heightfield.sampleHeight(context.origin[0] + x, context.origin[1] + z) + 0.45;
      const dx = -Math.cos(direction),
        dz = -Math.sin(direction);
      fixtureCount++;
      const mappedLampNearby =
        details.preferMappedProps === true &&
        (tile.pois ?? []).some(
          (p) =>
            p.class === 'street_lamp' &&
            hypot2(p.point[0] * context.tileSize - x, p.point[1] * context.tileSize - z) < 18,
        );
      if (
        style.streetlights &&
        !mappedLampNearby &&
        streetLights.length < maxStreetlights &&
        arms.some((arm) => arm.road.feature.tags?.lit !== 'no') &&
        // A corner touching an arterial keeps the mast arm, reaching into the junction.
        streetLamp(
          x,
          z,
          y,
          dx,
          dz,
          arms.some((arm) => mastArmRoad(arm.road)),
          Math.max(0.5, a.road.elevation + a.road.stack + 0.06),
          true,
        )
      )
        stats.streetlights++;
      // A curbside mast reaches across the approach, with heads facing arriving traffic.
      const approach = side === 1 ? a : b;
      const approachIndex = side === 1 ? i : (i + 1) % arms.length;
      if (style.trafficSignals && control?.signal && incomingArm(approach)) {
        stats.trafficSignals++;
        const sx = x + dx * 0.35,
          sz = z + dz * 0.35;
        const acrossX = side * approach.dz,
          acrossZ = -side * approach.dx;
        const lateral = side * ((sx - approach.x) * -approach.dz + (sz - approach.z) * approach.dx);
        const reach = Math.max(2, lateral + approach.width / 2 + 0.6);
        const armYaw = Math.atan2(acrossX, acrossZ);
        const headYaw = Math.atan2(approach.dx, approach.dz);
        // Include road grade when choosing mast height, retaining truck clearance.
        const roadHeight = context.heightfield.sampleHeight(
          context.origin[0] + sx + acrossX * reach,
          context.origin[1] + sz + acrossZ * reach,
        );
        const top = Math.max(y + 7.4, roadHeight + approach.road.elevation + 7.4);
        const oneway = approach.road.feature.oneway === true;
        const lanes = Math.min(
          3,
          Math.max(
            1,
            Math.floor(inferLaneCount(approach.road.feature, approach.width) / (oneway ? 1 : 2)),
          ),
        );
        // Head positions along the arm, measured from the pole.
        const distances = Array.from(
          { length: lanes },
          (_, lane) =>
            lateral +
            (oneway ? -approach.width / 2 : 0) +
            (approach.width * (lane + 0.5)) / (lanes * (oneway ? 1 : 2)),
        );
        // The cross street's name hangs beside the heads, between them and the pole when it
        // fits there, else past the last head on a longer arm. One per mast, so the signal
        // budget bounds these too.
        let armReach = reach;
        const named =
          signsShown && signProfile.streetNames?.mastArms
            ? crossStreetName(node, approach, signProfile.streetNames, side, lettered)
            : undefined;
        if (named) {
          const width = streetNamePanelWidth(named.name, STREET_NAME_MAST);
          const inner = Math.min(...distances) - 0.45 - 0.25;
          let along: number;
          if (inner - 0.6 >= width) along = inner - width / 2;
          else {
            along = Math.max(...distances) + 0.45 + 0.25 + width / 2;
            armReach = Math.max(reach, along + width / 2 + 0.2);
          }
          const sign: SurfaceSign = {
            kind: 'street-name',
            pattern: 'street-name-mast',
            appearance: signProfile,
            evidence: ['name', control.source === 'mapped' ? 'traffic_signals' : 'inferred-signal'],
            roadId: named.road.feature.id,
            x: sx + acrossX * along,
            z: sz + acrossZ * along,
            ground: y,
            dx: approach.dx,
            dz: approach.dz,
            lines: [named.name],
            source: 'mapped',
            // Hung just under the arm, whose underside is 11 cm below `top`.
            hang: top - 0.17 - STREET_NAME_MAST.height / 2 - y,
          };
          appendSurfaceSign(
            nameFaces,
            fixtures,
            sign,
            options.fonts,
            options.signFont,
            undefined,
            signBacks,
          );
          signs.push(sign);
          stats.roadSigns++;
          stats.streetNameSigns++;
        }
        fixtures.push(
          {
            x: sx,
            z: sz,
            y: (y + top) / 2,
            yaw: armYaw,
            size: [0.24, top - y, 0.24],
            color: '#626d73',
          },
          { x: sx, z: sz, y: y + 0.16, yaw: armYaw, size: [0.52, 0.32, 0.52], color: '#969c99' },
          { x: sx, z: sz, y: top - 0.1, yaw: armYaw, size: [0.34, 0.4, 0.34], color: '#626d73' },
          {
            x: sx + (acrossX * armReach) / 2,
            z: sz + (acrossZ * armReach) / 2,
            y: top,
            yaw: armYaw,
            size: [0.2, 0.22, armReach],
            color: '#626d73',
          },
        );
        for (const distance of distances) {
          const head: TerrainSignalHead = {
            x: sx + acrossX * distance,
            z: sz + acrossZ * distance,
            y: top - 1.05,
            yaw: headYaw,
            junction: [context.origin[0] + node.x, context.origin[1] + node.z],
            direction: [approach.dx, approach.dz],
            radius: node.radius,
            group: phaseGroups[approachIndex] as number,
            groups: phaseCount,
            offset: hash(context.origin[0] + node.x, context.origin[1] + node.z) * phaseCount * 29,
          };
          signalHeads.push(head);
          fixtures.push(
            { ...head, y: top - 0.3, size: [0.12, 0.6, 0.12], color: '#626d73' },
            { ...head, size: [0.9, 1.8, 0.12], color: '#c99b3c' },
            { ...head, size: [0.62, 1.5, 0.4], color: '#20272b' },
          );
          // Projecting visors shade the round lenses and make the head readable in daylight.
          for (let light = 0; light < 3; light++)
            fixtures.push({
              ...head,
              x: head.x + approach.dx * 0.3,
              z: head.z + approach.dz * 0.3,
              y: head.y + 0.58 - light * 0.38,
              size: [0.43, 0.07, 0.32],
              color: '#20272b',
            });
        }
      }
    }
  }

  const railways = appendTerrainRailways(group, {
    tile,
    context,
    network,
    style,
    signProfile,
    detailed,
    bridgeProfiles,
    blocked,
    fixtures,
    signFaces,
    fonts: options.fonts,
    font: options.signFont,
    maxFixtures,
    maxDetailElements: details.maxDetailElements ?? 16_000,
    ...(style.parkedCars && details.railCars?.length
      ? {
          railCars: details.railCars,
          vehicles,
          ...(details.railCarOccupancy !== undefined
            ? { railCarOccupancy: details.railCarOccupancy }
            : {}),
        }
      : {}),
  });
  stats.railTracks = railways.tracks;
  stats.railCrossings = railways.crossings;
  stats.railSwitches = railways.turnouts;
  stats.railSignals = railways.signals;

  const inferredParking =
    details.inferParking === false ? [] : inferTerrainParkingAreas(tile, network, context.tileSize);
  group.userData.inferredParkingAreas = inferredParking.reduce(
    (sum, f) => sum + f.polygons.length,
    0,
  );
  const areas = [...tile.landcover, ...inferredParking]
    .filter((feature) => areaKind(feature.class, feature.subclass) !== undefined)
    .flatMap((feature) => feature.polygons)
    .map((polygon) => ({ polygon, bounds: polygonBounds(polygon) }));
  // Whether a point on one lot's edge also touches another paved area (within 0.6 m).
  const touchesOtherArea = (x: number, z: number, self: TerrainSemanticPolygon): boolean => {
    const u = x / context.tileSize,
      v = z / context.tileSize,
      r = 0.6 / context.tileSize;
    return areas.some(
      ({ polygon, bounds }) =>
        polygon !== self &&
        u >= bounds[0] - r &&
        u <= bounds[2] + r &&
        v >= bounds[1] - r &&
        v <= bounds[3] + r &&
        [
          [0, 0],
          [r, 0],
          [-r, 0],
          [0, r],
          [0, -r],
        ].some(([du = 0, dv = 0]) => pointInPolygon([u + du, v + dv], polygon)),
    );
  };
  // Neighboring bays share a side line, and back-to-back rows a back line. Painted twice, the two
  // coplanar copies fought, and the paint's wear flickered as the camera moved; paint each once.
  const stallLines = new Set<string>();
  let distantCars = 0;
  const maxDistantCars = Math.round(maxLotCars / 4);
  for (const feature of [...tile.landcover, ...inferredParking]) {
    const kind = areaKind(feature.class, feature.subclass);
    if (!kind) continue;
    for (const polygon of feature.polygons) {
      // A lot takes one tone, from where its middle lies; its fringe and its bays' lines fade
      // into that tone.
      let lotBeneath = parkingBeneath;
      let color = kind === 'parking' ? style.parking : kind === 'plaza' ? style.plaza : style.path;
      if (kind === 'parking' && pavingStops > 0) {
        const [minU, minV, maxU, maxV] = polygonBounds(polygon);
        const tone = terrainPavingAreaTone(
          context.origin[0] + ((minU + maxU) / 2) * context.tileSize,
          context.origin[1] + ((minV + maxV) / 2) * context.tileSize,
          pavingStops,
        );
        color = `#${new THREE.Color(style.parking).multiplyScalar(tone).getHexString()}`;
        lotBeneath = { ...parkingBeneath, color };
      }
      // Pedestrian areas can overlap mapped or inferred parking. Distinct heights
      // keep those different-colored fills from competing in the depth buffer.
      const elevation = kind === 'parking' ? 0.3 : kind === 'plaza' ? 0.38 : 0.4;
      // Each edge's fringe just over its area, and clear of whatever else lies at that height:
      // 2 cm over the area put a lot's fringe in the plane of the streets and rail beds beside
      // it (0.32 m) and a plaza's in a footway area's (0.4 m). A lot's sits under every stacked
      // road and bed, a plaza's between a footway's shoulders and footway areas, a footway
      // area's under every stacked footway.
      const fringe = kind === 'parking' ? 0.31 : kind === 'plaza' ? 0.395 : 0.42;
      const start = pavement.vertexCount;
      appendTerrainSurfaceArea(pavement, polygon, new THREE.Color(color), elevation);
      const surface =
        kind === 'parking' ? TERRAIN_SURFACE_KIND.parking : TERRAIN_SURFACE_KIND.plaza;
      // Areas have no band to run joints along: pedestrian areas use the world paver grid.
      pavement.surfaceSince(start, surface);
      if (detailed)
        appendAreaFringe(
          edges,
          polygon,
          { color, elevation: fringe, surface },
          // Where a lot or plaza meets a road (within a curb-and-gutter's width), a footway,
          // another paved area or a building, the edge belongs to them and stays clean.
          (points) =>
            points.every(
              (p) =>
                !network.occupied(p[0], p[1], 1.5, undefined, true) &&
                !blocked(p[0], p[1]) &&
                !touchesOtherArea(p[0], p[1], polygon),
            ),
        );
      if (kind !== 'parking') continue;
      stats.parkingAreas++;
      if (!detailed && context.address.level === context.pyramid.maxLevel - 1 && style.parkedCars) {
        // Distant parked-car color patches share the lot mesh; no vehicle meshes/textures.
        const bounds = polygonBounds(polygon);
        const step = 8 / context.tileSize;
        for (
          let u = Math.ceil(bounds[0] / step) * step;
          u < bounds[2] && distantCars < maxDistantCars;
          u += step
        )
          for (
            let v = Math.ceil(bounds[1] / step) * step;
            v < bounds[3] && distantCars < maxDistantCars;
            v += step
          ) {
            const x = u * context.tileSize,
              z = v * context.tileSize;
            const seed = hash(context.origin[0] + x, context.origin[1] + z);
            const w = 0.9 / context.tileSize,
              d = 2.2 / context.tileSize;
            const patch = {
              outer: [
                [u - w, v - d],
                [u + w, v - d],
                [u + w, v + d],
                [u - w, v + d],
              ] as TerrainSemanticPoint[],
            };
            if (
              seed >= (details.parkingOccupancy ?? 0.7) ||
              blocked(x, z) ||
              network.occupied(x, z, 2) ||
              !patch.outer.every((p) => pointInPolygon(p, polygon))
            )
              continue;
            const tint = ['#a5afb2', '#59656b', '#bcbab0', '#777a77'][
              Math.floor(seed * 31) % 4
            ] as string;
            appendTerrainSurfaceArea(pavement, patch, new THREE.Color(tint), elevation + 0.06);
            distantCars++;
            stats.parkedCars++;
          }
      }
      if (!detailed || (!style.parkingStalls && !style.parkedCars) || remaining <= 0) continue;
      // Align stalls to the longest mapped boundary, and anchor the lattice in world space.
      let angle = 0,
        longest = 0;
      const ring = normalizeRing(polygon.outer);
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i],
          b = ring[(i + 1) % ring.length];
        if (!a || !b) continue;
        const length = hypot2(b[0] - a[0], b[1] - a[1]);
        if (length > longest) {
          longest = length;
          angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
        }
      }
      // Canonical orientation avoids reversing the lattice when a decoder reverses ring winding.
      angle = ((angle % Math.PI) + Math.PI) % Math.PI;
      const dx = Math.cos(angle),
        dz = Math.sin(angle);
      const projected = ring.map((p) => {
        const x = p[0] * context.tileSize + context.origin[0];
        const z = p[1] * context.tileSize + context.origin[1];
        return [x * dx + z * dz, -x * dz + z * dx];
      });
      const [minU, minV, maxU, maxV] = polygonBounds({
        outer: projected as TerrainSemanticPoint[],
      });
      const toLocal = (u: number, v: number): TerrainSemanticPoint => [
        u * dx - v * dz - context.origin[0],
        u * dz + v * dx - context.origin[1],
      ];
      const valid = (p: TerrainSemanticPoint): boolean =>
        inTile(p[0], p[1]) &&
        pointInPolygon([p[0] / context.tileSize, p[1] / context.tileSize], polygon) &&
        !network.occupied(p[0], p[1], 0.5) &&
        !blocked(p[0], p[1]);
      const rows: { v: number; side: number }[] = [];
      // Use mapped service aisles as row anchors when available. The fallback lattice is
      // for parking polygons without internal aisle geometry.
      for (const road of network.roads) {
        if (road.kind !== 'service') continue;
        for (let i = 1; i < road.path.points.length && rows.length < 256; i++) {
          const a = road.path.points[i - 1] as TerrainSemanticPoint;
          const b = road.path.points[i] as TerrainSemanticPoint;
          const length = hypot2(b[0] - a[0], b[1] - a[1]);
          if (length < 10 || Math.abs((b[0] - a[0]) * dx + (b[1] - a[1]) * dz) / length < 0.97)
            continue;
          if (
            !pointInPolygon(
              [(a[0] + b[0]) / (2 * context.tileSize), (a[1] + b[1]) / (2 * context.tileSize)],
              polygon,
            )
          )
            continue;
          const across = -(a[0] + context.origin[0]) * dz + (a[1] + context.origin[1]) * dx;
          for (const sign of [-1, 1]) {
            const v = across + sign * (road.width / 2 + 0.55 + 5.2);
            const side = -sign;
            if (!rows.some((row) => Math.abs(row.v + row.side * 2.6 - v - side * 2.6) < 5.15))
              rows.push({ v, side });
          }
        }
      }
      if (!rows.length)
        for (let v = Math.ceil(minV / 16.8) * 16.8; v < maxV && rows.length < 256; v += 16.8) {
          rows.push({ v, side: -1 }, { v, side: 1 });
        }
      for (const row of rows) {
        const { v } = row;
        for (let u = Math.ceil(minU / 2.65) * 2.65; u < maxU && remaining > 0; u += 2.65) {
          for (const side of [row.side]) {
            if (remaining-- <= 0) break;
            const center = toLocal(u + 1.325, v + side * 2.6);
            const corners = [
              toLocal(u, v),
              toLocal(u + 2.65, v),
              toLocal(u + 2.65, v + side * 5.2),
              toLocal(u, v + side * 5.2),
            ];
            const samples = [
              ...corners,
              center,
              ...corners.map((p, i) => midpoint(p, corners[(i + 1) % 4] as TerrainSemanticPoint)),
            ];
            if (!samples.every(valid)) continue;
            // Check complete bays at sub-meter spacing so narrow holes/obstacles don't get cars.
            let fits = true;
            for (let a = 0.4; a < 2.65 && fits; a += 0.6)
              for (let b = 0.4; b < 5.2; b += 0.6) {
                if (!valid(toLocal(u + a, v + side * b))) {
                  fits = false;
                  break;
                }
              }
            if (!fits) continue;
            stats.parkingBays++;
            if (style.parkingStalls) {
              for (const [a, b] of [
                [corners[3], corners[0]],
                [corners[0], corners[1]],
                [corners[1], corners[2]],
              ]) {
                if (!a || !b) continue;
                const ends = [a, b]
                  .map((p) => `${Math.round(p[0] * 100)}/${Math.round(p[1] * 100)}`)
                  .sort()
                  .join(':');
                if (stallLines.has(ends)) continue;
                stallLines.add(ends);
                const line = terrainLinePath(
                  [
                    a.map((n) => n / context.tileSize),
                    b.map((n) => n / context.tileSize),
                  ] as TerrainSemanticPoint[],
                  context.tileSize,
                );
                appendTerrainLineBand(marks, line, {
                  width: 0.1,
                  color: style.white,
                  elevation: 0.345,
                  surface: TERRAIN_SURFACE_KIND.paint,
                  beneath: lotBeneath,
                });
              }
            }
            const seed = hash(center[0] + context.origin[0], center[1] + context.origin[1]);
            if (
              style.parkedCars &&
              parkedVehicles.length > 0 &&
              seed < (details.parkingOccupancy ?? 0.7)
            ) {
              const baseYaw = -angle + (side < 0 ? Math.PI : 0);
              const wx = context.origin[0] + center[0],
                wz = context.origin[1] + center[1];
              const first = pickParkedVehicle(parkedVehicles, hash(wx + 19.7, wz - 37.1));
              if (!first) continue;
              // Motorcycles, scooters and mopeds stand two or three to a car's bay, side by side
              // and a little staggered, each its own pick from the region's two-wheelers.
              const row = first.spec.width <= PARKED_TWO_WHEELER_WIDTH;
              twoWheelers ??= parkedVehicles.filter(
                (v) => v.spec.width <= PARKED_TWO_WHEELER_WIDTH,
              );
              const count = row ? 2 + Math.floor(hash(wx - 7.3, wz + 2.9) * 2) : 1;
              for (let k = 0; k < count; k++) {
                const vehicle =
                  k === 0
                    ? first
                    : (pickParkedVehicle(twoWheelers, hash(wx + 19.7 + k * 3.1, wz - 37.1 - k)) ??
                      first);
                const across = row ? (k - (count - 1) / 2) * (2.65 / count) : 0;
                const stagger = row ? (hash(wx + k * 1.7, wz + 4.1) - 0.5) * 0.5 : 0;
                const x = center[0] + dx * across - dz * side * stagger,
                  z = center[1] + dz * across + dx * side * stagger;
                const yaw = baseYaw + (row ? (hash(wz + k, wx - k) - 0.5) * 0.16 : 0);
                const px = context.origin[0] + x,
                  pz = context.origin[1] + z;
                const palette = vehicle.colors?.length
                  ? vehicle.colors
                  : ['#b7c0c5', '#566d82', '#914c40', '#e0dccc', '#3e4b50', '#8d989b'];
                const paint = row ? hash(px * 1.3, pz * 0.7) : seed;
                const color = palette[Math.floor(paint * 79) % palette.length] as string;
                lotCandidates.push({ rank: seed, x, z, yaw, vehicle, color });
              }
            }
          }
        }
      }
    }
  }
  // The lots' cars, thinned to the budget. The first `maxFixtures` of them become entities within
  // the vehicle system's own reach; a crowd past that is offered near the player only, as the
  // curbs' cars are (`curbVehicles`).
  const lotCars: VehiclePlacement[] = [];
  if (lotCandidates.length > maxLotCars) {
    lotCandidates.sort((a, b) => a.rank - b.rank || a.x - b.x || a.z - b.z);
    lotCandidates.length = maxLotCars;
  }
  for (const { x, z, yaw, vehicle, color } of lotCandidates) {
    const { id: kind, spec } = vehicle;
    const px = context.origin[0] + x,
      pz = context.origin[1] + z;
    const heights = [spec.wheelbase / 2, -spec.wheelbase / 2].flatMap((wheelZ) =>
      [-spec.wheelTrack / 2, spec.wheelTrack / 2].map(
        (wheelX) =>
          pavement.groundHeight(
            x + Math.cos(yaw) * wheelX + Math.sin(yaw) * wheelZ,
            z - Math.sin(yaw) * wheelX + Math.cos(yaw) * wheelZ,
          ) + 0.3,
      ),
    );
    const [fl, fr, rl, rr] = heights as [number, number, number, number];
    (vehicles.length < maxFixtures ? vehicles : lotCars).push({
      id: `parked-car:${Math.round(px * 10)}:${Math.round(pz * 10)}`,
      kind,
      color,
      spec,
      position: [px, (fl + fr + rl + rr) / 4, pz],
      yaw,
      pitch: Math.atan2((rl + rr - fl - fr) / 2, spec.wheelbase),
      // A cycle's track is zero: it stands upright.
      roll: spec.wheelTrack > 0 ? Math.atan2((fr + rr - fl - rl) / 2, spec.wheelTrack) : 0,
    });
  }
  stats.parkedCars += lotCandidates.length;
  for (const mesh of [
    pavement.weldedMesh(PAVED_AREAS_MESH),
    edges.weldedMesh('surface:edges'),
    roads.weldedMesh('semantic:transportation', roadMaterial),
    marks.weldedMesh('surface:markings'),
  ]) {
    if (!mesh) continue;
    // A host pavement material (createTerrainSurfaceRenderer's setMaterial) replaces the plain one.
    if (mesh.name !== 'semantic:transportation' || roadMaterial === undefined)
      mesh.userData[TERRAIN_PAVEMENT] = true;
    // Aircraft stand on paved areas as on airside pavement (sampleAirportPavement).
    if (isAircraftPavementMesh(mesh.name)) tagAirportPavement(mesh);
    group.add(mesh);
  }
  const signMesh = signFaces.weldedMesh('surface:road-signs', undefined, false);
  if (signMesh) group.add(signMesh);
  const nameMesh = nameFaces.weldedMesh('surface:street-names', undefined, false);
  if (nameMesh) group.add(nameMesh);
  const backMesh = signBacks.weldedMesh('surface:sign-backs', undefined, false);
  if (backMesh) {
    backMesh.userData[SMALL_CASTER] = true;
    group.add(backMesh);
  }
  // Reserve one box per wire first. Spend spare boxes on sag without displacing poles or hydrants.
  const extra = 2 * (WIRE_PIECES - 1);
  for (const [a, b] of spans) {
    const sag = furniture + extra <= maxFurniture ? wireSag : 0;
    if (sag) furniture += extra;
    appendTerrainWire(fixtures, a[0], b[0], 0.03, '#2a2a2a', sag);
    appendTerrainWire(fixtures, a[1], b[1], 0.03, '#2a2a2a', sag);
  }
  const fixtureMesh = createTerrainBoxInstances(fixtures, 'surface:street-fixtures');
  if (fixtureMesh) {
    // One batch for the tile: in it, posts and lamps cast near the camera.
    fixtureMesh.userData[SMALL_CASTER] = true;
    group.add(fixtureMesh);
  }
  // Curbside cars, and the lots' past `maxFixtures`, become entities only near the player
  // (`vehiclesNear`): a tile holds hundreds, and every one in `vehicles` within 300 m becomes one.
  const curbCars = keepCurbCars();
  stats.curbCars = curbCars.length;
  stats.parkedCars += curbCars.length;
  const curbVehicles = [...curbCars, ...lotCars];
  group.userData.curbVehicles = curbVehicles;
  if (curbVehicles.length)
    group.userData.vehiclesNear = (position: readonly [number, number, number]) =>
      curbCarsNear(curbVehicles, position);
  if (renderVehicles && (vehicles.length || curbVehicles.length))
    group.add(createParkedVehicleBatch([...vehicles, ...curbVehicles], context.origin));
  appendTerrainSignalLenses(group, signalHeads);
  appendTerrainStreetLights(group, streetLights, context);
  // Last, as the worker host adds it: the two build the same children in the same order.
  appendTerrainSignGlow(group);
  markTerrainSurfaceDetail(group);
  stats.detailLimited =
    remaining <= 0 ||
    fixtureCount >= maxFixtures ||
    streetLights.length >= maxStreetlights ||
    signs.length - stats.streetNameSigns >= 48 ||
    namedCorners >= STREET_NAME_SIGNS_PER_TILE;
  return group;
}

/**
 * A raised road's structure stands clear of the ground it is grouped with, and shades it. The
 * group casts nothing (`userData.shadowCaster`), so what does says so itself.
 */
export function castStructureShadow(mesh: THREE.Mesh): void {
  mesh.castShadow = true;
  mesh.userData.shadowCaster = true;
  castStructure(mesh);
}

export interface TerrainSurfaceGenerator {
  generate(
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
    options: TerrainSurfaceOptions,
  ): Promise<THREE.Group | undefined>;
  dispose(): void;
}

export interface TerrainSurfaceRenderer {
  /** Synchronous construction for direct/static consumers. Streamed renderers use createTileAsync. */
  createTile(tile: TerrainSemanticTile, context: TerrainPyramidTileLayerContext): THREE.Group;
  /** Resolves only when the newest requested style is ready, or undefined after cancellation. */
  createTileAsync(
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
  ): Promise<THREE.Group | undefined>;
  disposeTile(object: THREE.Object3D): void;
  /** Refresh resident tiles cooperatively, without refetching map data or rebuilding buildings. */
  setOptions(options: TerrainSurfaceOptions): Promise<void>;
  /**
   * Draw roads, sidewalks, markings and lots with `material` (for example
   * `createTerrainPavementMaterialAsync`, which reads their `surfaceDetail`), on resident tiles
   * and every later one. Undefined restores the plain vertex-color material.
   */
  setMaterial(material: THREE.Material | undefined): void;
  /** Absolute simulation time in seconds; optionally resolve colours from a traffic graph. */
  updateSignals(elapsedSeconds: number, resolve?: TerrainTrafficSignalResolver): void;
  /** Fade streetlamp emission and pavement pools, 0 (day) to 1 (night). */
  setNightFactor(factor: number): void;
  /**
   * Draw each tile's lamps as points of light (`surface:night-glow`) with `material`
   * (`createNightGlowMaterialAsync` of molen-client, the host's) out to `reach` meters, past the
   * lamp heads and pools; undefined removes them. Resident tiles and every later one.
   */
  setNightGlow(material: THREE.Material | undefined, reach?: number): void;
  /**
   * Visit lamps on attached, visible tiles; positions are local to each source object. `wanted`,
   * when given, is asked once for each tile's lamps and may refuse them all: a city view holds
   * thousands of lamps, nearly all of them on tiles too far away to matter to the caller.
   */
  visitStreetLights(
    visit: (light: TerrainStreetLight, source: THREE.Object3D) => void,
    wanted?: (lights: readonly TerrainStreetLight[], source: THREE.Object3D) => boolean,
  ): void;
  /**
   * Lamps on attached, visible tiles, and how many such tiles there are, lit or not: how much
   * of the ground in view is lit streets (a city's sky glow).
   */
  streetLightCount(): { lamps: number; tiles: number };
  /**
   * Hide each tile's small street detail (signs, fixtures, signal lenses, lane markings, parked
   * cars) when the tile lies farther from `position` (the scene camera's world position) than
   * the detail's `userData.detailDistance`, and show it again as the camera nears. Call every
   * frame; it works only after the camera has moved or tiles have changed. Detail that coarser
   * tiles draw too (`userData.detailCoarserLevels`) is measured to the coarsest such tile over
   * the same ground, so a tile and the finer ones that replace it show the same detail.
   */
  updateDetail(position: THREE.Vector3): void;
  stats(): TerrainSurfaceStats & {
    tiles: number;
    loading: number;
    style: string;
    /** Changes only when rendered geometry is installed, replaced or removed. */
    geometryRevision: number;
  };
  dispose(): void;
}

/**
 * Draw distances (meters from the camera to the detail's bounds) for a surface tile's small
 * detail; see `TerrainSurfaceRenderer.updateDetail`. From a jet, a view held hundreds of these
 * draws for tiles kilometers away, where a sign, a signal lens or a lane line is under a pixel.
 */
const FIXTURE_DISTANCE = 900;
/**
 * Street-name lettering, measured to the tile's footprint: past ~150 m its capitals are under two
 * pixels even on a mast panel, and a city tile's double-faced plates run to ~170k triangles.
 */
const STREET_NAME_DISTANCE = 250;
/** Lamps as points of light (`setNightGlow`), by default: well past their heads and pools. */
export const NIGHT_GLOW_DISTANCE = 6000;
const MARKING_DISTANCE = 1500;
const PARKED_CAR_DISTANCE = 1500;
/** Rails in 3D and catenary wires: centimeters across, so they hand over to the track shading
 * (and to nothing) well before they shrink below a pixel. Both count the camera's height above
 * the ground too (`userData.detailAboveGround`): from a plane, a tile under it is not near. */
const RAIL_DISTANCE = 260;
const WIRE_DISTANCE = 200;
/** Signal time, seconds, between advances of the tiles' signal lenses (see updateSignals). */
const SIGNAL_STEP = 0.1;

/**
 * Give a surface tile's small detail its draw distance (`userData.detailDistance`), and keep its
 * paint out of walking and driving collision (`userData.walkIgnore`). Paint floats a few
 * centimeters over the asphalt so the two never fight in the depth buffer; solid, each lane line,
 * dash and crosswalk bar was a step a wheel jolted over, and crosswalks a washboard.
 */
export function markTerrainSurfaceDetail(group: THREE.Object3D): void {
  dressTerrainRailMeshes(group);
  for (const child of group.children) {
    if (child.name === 'surface:markings') child.userData.walkIgnore = true;
    const distance =
      child.name === 'surface:markings'
        ? MARKING_DISTANCE
        : child.name === 'surface:parked-cars'
          ? PARKED_CAR_DISTANCE
          : child.name === 'surface:street-names' || child.name === 'surface:night-street-names'
            ? STREET_NAME_DISTANCE
            : child.name === 'surface:night-glow'
              ? ((child.userData.detailDistance as number | undefined) ?? NIGHT_GLOW_DISTANCE)
              : /^surface:(road-signs|sign-backs|street-fixtures|signal-|night-)/.test(child.name)
                ? FIXTURE_DISTANCE
                : child.name === TERRAIN_RAIL_MESHES.rails
                  ? RAIL_DISTANCE
                  : child.name === TERRAIN_RAIL_MESHES.wires
                    ? WIRE_DISTANCE
                    : undefined;
    if (distance !== undefined) child.userData.detailDistance = distance;
    // Cars stand in rail yards on tiles a level coarser than the finest too (see surface-rail.ts).
    if (child.name === 'surface:parked-cars') child.userData.detailCoarserLevels = 1;
  }
}

/** One controller can be shared by all semantic renderers in a viewer. */
export function createTerrainSurfaceRenderer(
  initial: TerrainSurfaceOptions = {},
  generator?: TerrainSurfaceGenerator,
  /** Resolve a tile's regional fleet on the host before serializing its worker job. */
  parkedVehiclesAt?: (x: number, z: number) => readonly TerrainParkedVehicle[],
  /** Resolve one country appearance per tile before worker serialization. Explicit options win. */
  signProfileAt?: (x: number, z: number) => Readonly<TerrainRoadSignProfile> | undefined,
): TerrainSurfaceRenderer {
  let options = initial;
  const optionsAt = (context: TerrainPyramidTileLayerContext): TerrainSurfaceOptions => {
    const x = context.origin[0] + context.tileSize / 2,
      z = context.origin[1] + context.tileSize / 2;
    const profile = options.signProfile ?? signProfileAt?.(x, z);
    return {
      ...options,
      ...(profile ? { signProfile: profile } : {}),
      ...(parkedVehiclesAt
        ? { details: { ...options.details, parkedVehicles: parkedVehiclesAt(x, z) } }
        : {}),
    };
  };
  resolveTerrainSurfaceStyle(options.style, options.details);
  interface Entry {
    /** The tile, for rebuilds when options change (see keepTerrainSemanticTile). */
    tile: () => TerrainSemanticTile;
    context: TerrainPyramidTileLayerContext;
    controller?: AbortController;
    pending?: Promise<void>;
    cleanup: () => void;
  }
  const tiles = new Map<THREE.Object3D, Entry>();
  let revision = 0;
  let geometryRevision = 0;
  let disposed = false;
  let signalTime = 0;
  /** The signal time the tiles were last advanced to (see updateSignals). */
  let signalsAdvancedAt = Number.NEGATIVE_INFINITY;
  let nightFactor = 0;
  let signalResolver: TerrainTrafficSignalResolver | undefined;
  let detailRevision = -1;
  const detailAt = new THREE.Vector3(Number.POSITIVE_INFINITY, 0, 0);
  const detailMin = new THREE.Vector3();
  const detailMax = new THREE.Vector3();
  /**
   * Tiles whose detail was last chosen before they had a place in a scene (built, and still being
   * prepared and published), with the top of the tree each was under then. A pass waits for the
   * camera to move 25 m, and a tile shown in the meantime kept the choice made where it was not:
   * its signs, markings and parked cars went missing for a few hundred milliseconds after it
   * replaced a coarser tile that drew them (longer, the slower the camera). These are chosen
   * again the frame their place changes.
   */
  const unplaced = new Map<THREE.Object3D, THREE.Object3D>();
  const topOf = (object: THREE.Object3D): THREE.Object3D => {
    let top = object;
    while (top.parent !== null) top = top.parent;
    return top;
  };
  /** Horizontal distance from `position` to the footprint of `root`'s ancestor `up` levels coarser. */
  const footprintDistance = (
    root: THREE.Object3D,
    context: TerrainPyramidTileLayerContext,
    up: number,
    position: THREE.Vector3,
  ): number => {
    const size = context.tileSize;
    const scale = 2 ** up;
    const x = -(context.address.x % scale) * size;
    const z = -(context.address.z % scale) * size;
    detailMin.set(x, 0, z).applyMatrix4(root.matrixWorld);
    detailMax.set(x + size * scale, 0, z + size * scale).applyMatrix4(root.matrixWorld);
    const dx = Math.max(
      Math.min(detailMin.x, detailMax.x) - position.x,
      0,
      position.x - Math.max(detailMin.x, detailMax.x),
    );
    const dz = Math.max(
      Math.min(detailMin.z, detailMax.z) - position.z,
      0,
      position.z - Math.max(detailMin.z, detailMax.z),
    );
    return hypot2(dx, dz);
  };
  const chooseDetail = (root: THREE.Object3D, entry: Entry, position: THREE.Vector3): void => {
    const top = topOf(root);
    if ((top as THREE.Scene).isScene === true) unplaced.delete(root);
    else unplaced.set(root, top);
    const object = root.children[0];
    if (object === undefined) return;
    // Where the tile stands now. The matrix it was last drawn with is not that: a stream keeps
    // tiles out of the scene's walks while they are hidden (its warm cache, ground prepared ahead
    // of the camera), and each floating-origin rebase since moved the world under them. Measured
    // by a stale matrix, a tile ahead of an aircraft read a rebase or two farther off than it
    // was, and came on screen with detail hidden that its place called for.
    root.updateWorldMatrix(true, false);
    const { address, pyramid } = entry.context;
    const size = entry.context.tileSize;
    // Measured to the tile's footprint, not each mesh's bounds: computing those for every
    // newly arrived tile's meshes was a 10 ms frame under a jet.
    const distance = footprintDistance(root, entry.context, 0, position);
    const originX = Math.min(detailMin.x, detailMax.x);
    const originY = detailMin.y;
    const originZ = Math.min(detailMin.z, detailMax.z);
    // Detail drawn on coarser tiles as well is measured to the coarsest of them over this ground.
    // Each tile's own footprint gave a tile and its children different answers: a coarse tile is
    // near when any part of it is, so the cars in a yard a kilometer and a half off stood on the
    // coarse tile, went when its children took over, and came back as the camera closed in.
    const everyLevel = options.details?.detailLevelsBelowMax ?? 0;
    const below = pyramid.maxLevel - address.level;
    let sharedUp = -1;
    let sharedDistance = distance;
    // The camera's height above the tile's ground, for detail flagged detailAboveGround.
    let above: number | undefined;
    for (const child of object.children) {
      const limit = child.userData.detailDistance as number | undefined;
      if (limit === undefined) continue;
      const coarser = Math.max(everyLevel, (child.userData.detailCoarserLevels as number) ?? 0);
      const up = Math.max(0, Math.min(coarser - below, address.level - pyramid.minLevel));
      let reach = distance;
      if (up > 0) {
        if (up !== sharedUp) {
          sharedUp = up;
          sharedDistance = footprintDistance(root, entry.context, up, position);
        }
        reach = sharedDistance;
      }
      if (child.userData.detailAboveGround === true) {
        above ??=
          position.y -
          originY -
          entry.context.heightfield.sampleHeight(
            entry.context.origin[0] + Math.max(0, Math.min(size, position.x - originX)),
            entry.context.origin[1] + Math.max(0, Math.min(size, position.z - originZ)),
          );
        child.visible = hypot2(reach, Math.max(0, above)) <= limit;
      } else child.visible = reach <= limit;
    }
  };
  let pavement: THREE.Material | undefined;
  let glowMaterial: THREE.Material | undefined;
  let glowReach = NIGHT_GLOW_DISTANCE;
  const plain = new WeakMap<THREE.Mesh, THREE.Material | THREE.Material[]>();
  /** A tile's lamps as glows: added, re-dressed or taken away as the renderer's glow is. */
  const lampGlow = (object: THREE.Object3D): void => {
    const source = object.userData.streetLights !== undefined ? object : object.children[0];
    if (source === undefined) return;
    const lights = source.userData.streetLights as TerrainStreetLight[] | undefined;
    const existing = source.children.find((child) => child.name === 'surface:night-glow') as
      | THREE.Mesh
      | undefined;
    if (glowMaterial === undefined || lights === undefined || lights.length === 0) {
      if (existing === undefined) return;
      source.remove(existing);
      existing.geometry.dispose();
      return;
    }
    const glow = existing ?? createTerrainLampGlow(lights, glowMaterial);
    glow.material = glowMaterial;
    glow.userData.detailDistance = glowReach;
    if (existing === undefined) {
      source.add(glow);
      geometryRevision++;
    }
  };
  const dress = (object: THREE.Object3D): void => {
    lampGlow(object);
    updateTerrainStreetLights(object, nightFactor);
    object.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh || mesh.userData[TERRAIN_PAVEMENT] !== true) return;
      if (!plain.has(mesh)) plain.set(mesh, mesh.material);
      mesh.material = pavement ?? (plain.get(mesh) as THREE.Material);
    });
  };
  const register = (
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
  ): THREE.Group => {
    if (disposed) throw new Error('Surface renderer is disposed');
    const root = new THREE.Group();
    root.name = 'semantic:surface-layer';
    const abort = (): void => renderer.disposeTile(root);
    context.signal.addEventListener('abort', abort, { once: true });
    tiles.set(root, {
      tile: keepTerrainSemanticTile(tile),
      context,
      cleanup: () => context.signal.removeEventListener('abort', abort),
    });
    root.userData.disposeTerrainSurfaces = () => renderer.disposeTile(root);
    return root;
  };
  const rebuild = (root: THREE.Object3D, entry: Entry): Promise<void> => {
    entry.controller?.abort();
    const controller = new AbortController();
    entry.controller = controller;
    const requested = optionsAt(entry.context);
    const build = async (): Promise<void> => {
      const object = generator
        ? await generator.generate(
            entry.tile(),
            { ...entry.context, signal: controller.signal },
            requested,
          )
        : createTerrainSurfaceObject(entry.tile(), entry.context, requested);
      if (!object) return;
      if (disposed || controller.signal.aborted || !tiles.has(root)) {
        disposeTerrainSurfaceObject(object);
        return;
      }
      disposeTerrainSurfaceObject(root);
      root.clear();
      dress(object);
      root.add(object);
      updateTerrainSurfaceSignals(object, signalTime, signalResolver);
      geometryRevision++;
    };
    const pending = build().finally(() => {
      if (entry.pending === pending) entry.pending = undefined;
    });
    entry.pending = pending;
    return pending;
  };
  const renderer: TerrainSurfaceRenderer = {
    createTile(tile, context) {
      const root = register(tile, context);
      try {
        const object = createTerrainSurfaceObject(tile, context, optionsAt(context));
        dress(object);
        root.add(object);
        updateTerrainSurfaceSignals(object, signalTime, signalResolver);
        geometryRevision++;
      } catch (error) {
        renderer.disposeTile(root);
        throw error;
      }
      return root;
    },
    async createTileAsync(tile, context) {
      if (context.signal.aborted) return undefined;
      const root = register(tile, context);
      const entry = tiles.get(root) as Entry;
      rebuild(root, entry);
      try {
        // Live options can replace a queued job while its caller awaits the older revision.
        while (entry.pending) await entry.pending;
        return tiles.has(root) && !disposed ? root : undefined;
      } catch (error) {
        renderer.disposeTile(root);
        throw error;
      }
    },
    disposeTile(root) {
      const entry = tiles.get(root);
      if (entry && root.children.length > 0) geometryRevision++;
      tiles.delete(root);
      unplaced.delete(root);
      entry?.controller?.abort();
      entry?.cleanup();
      delete root.userData.disposeTerrainSurfaces;
      disposeTerrainSurfaceObject(root);
    },
    async setOptions(next) {
      if (disposed) throw new Error('Surface renderer is disposed');
      resolveTerrainSurfaceStyle(next.style, next.details);
      options = next;
      const current = ++revision;
      if (generator) {
        // Dispatch is bounded by the bridge. Enqueue replacements together so initial tile
        // callers remain attached to their newest revision throughout an options change.
        await Promise.all([...tiles].map(([root, entry]) => rebuild(root, entry)));
        return;
      }
      for (const [root, entry] of [...tiles]) {
        if (current !== revision) return;
        if (!tiles.has(root)) continue;
        await rebuild(root, entry);
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
      }
    },
    setMaterial(material) {
      pavement = material;
      for (const root of tiles.keys()) dress(root);
    },
    setNightGlow(material, reach) {
      glowMaterial = material;
      if (reach !== undefined) {
        if (!(reach > 0)) throw new Error('Night glow reach must be positive');
        glowReach = reach;
      }
      for (const root of tiles.keys()) {
        const object = root.children[0];
        if (object === undefined) continue;
        lampGlow(object);
        updateTerrainStreetLights(object, nightFactor);
      }
      // Detail is chosen again for the new reach.
      geometryRevision++;
    },
    setNightFactor(factor) {
      if (!Number.isFinite(factor)) throw new Error('Night factor must be finite');
      const next = Math.max(0, Math.min(1, factor));
      // A tunnel's lamps are the terrain's too, and every host that has a night sets it here.
      setTerrainTunnelNight(next);
      if (next === nightFactor) return;
      nightFactor = next;
      for (const root of tiles.keys()) {
        const object = root.children[0];
        if (object) updateTerrainStreetLights(object, nightFactor);
      }
    },
    visitStreetLights(visit, wanted) {
      for (const root of tiles.keys()) {
        const source = root.children[0];
        if (!source || !root.parent) continue;
        const lights = source.userData.streetLights as TerrainStreetLight[] | undefined;
        if (lights === undefined || lights.length === 0) continue;
        let visible = true;
        for (let parent: THREE.Object3D | null = source; parent && visible; parent = parent.parent)
          visible = parent.visible;
        if (!visible) continue;
        if (wanted !== undefined && !wanted(lights, source)) continue;
        for (const light of lights) visit(light, source);
      }
    },
    streetLightCount() {
      let lamps = 0;
      let count = 0;
      for (const root of tiles.keys()) {
        const source = root.children[0];
        if (!source || !root.parent) continue;
        let visible = true;
        for (let parent: THREE.Object3D | null = source; parent && visible; parent = parent.parent)
          visible = parent.visible;
        if (!visible) continue;
        count++;
        lamps += (source.userData.streetLights as TerrainStreetLight[] | undefined)?.length ?? 0;
      }
      return { lamps, tiles: count };
    },
    updateDetail(position) {
      // A tile published since its detail was chosen: chosen again now, where it stands.
      for (const [root, top] of unplaced) {
        const entry = tiles.get(root);
        if (entry === undefined) unplaced.delete(root);
        else if (topOf(root) !== top) chooseDetail(root, entry, position);
      }
      if (detailRevision === geometryRevision && detailAt.distanceToSquared(position) < 625) return;
      detailRevision = geometryRevision;
      detailAt.copy(position);
      for (const [root, entry] of tiles) chooseDetail(root, entry, position);
    },
    updateSignals(elapsedSeconds, resolve) {
      if (!Number.isFinite(elapsedSeconds)) throw new Error('Signal time must be finite');
      signalTime = elapsedSeconds;
      signalResolver = resolve;
      // A lens changes every few seconds, and a host calls this every frame: the tiles are
      // visited once the time has moved SIGNAL_STEP (either way), and only those whose lenses are
      // drawn. Every frame, a city's tiles (two name lookups each, then every head's phase) were
      // 17 ms of each second of a flight over Osaka. A tile built in between starts at the
      // current time (see `rebuild`).
      if (Math.abs(elapsedSeconds - signalsAdvancedAt) < SIGNAL_STEP) return;
      signalsAdvancedAt = elapsedSeconds;
      for (const root of tiles.keys()) {
        const object = root.children[0];
        if (object && terrainSignalLensesShown(object))
          updateTerrainSurfaceSignals(object, signalTime, signalResolver);
      }
    },
    stats() {
      const sum = {
        runways: 0,
        taxiways: 0,
        aprons: 0,
        roads: 0,
        parkingAreas: 0,
        junctions: 0,
        streetlights: 0,
        streetFurniture: 0,
        trafficSignals: 0,
        roadSigns: 0,
        streetNameSigns: 0,
        parkingBays: 0,
        parkedCars: 0,
        curbCars: 0,
        railTracks: 0,
        railCrossings: 0,
        railSwitches: 0,
        railSignals: 0,
        detailLimited: false,
        tiles: tiles.size,
        loading: 0,
        geometryRevision,
        style: resolveTerrainSurfaceStyle(options.style, options.details).id,
      };
      for (const [root, entry] of tiles) {
        if (entry.pending) sum.loading++;
        const stats = root.children[0]?.userData.surfaceStats as TerrainSurfaceStats | undefined;
        if (!stats) continue;
        for (const key of [
          'runways',
          'taxiways',
          'aprons',
          'roads',
          'parkingAreas',
          'junctions',
          'streetlights',
          'streetFurniture',
          'trafficSignals',
          'roadSigns',
          'streetNameSigns',
          'parkingBays',
          'parkedCars',
          'curbCars',
          'railTracks',
          'railCrossings',
          'railSwitches',
          'railSignals',
        ] as const)
          sum[key] += stats[key] ?? 0;
        sum.detailLimited ||= stats.detailLimited;
      }
      return sum;
    },
    dispose() {
      disposed = true;
      revision++;
      for (const root of tiles.keys()) renderer.disposeTile(root);
      generator?.dispose();
    },
  };
  return renderer;
}
