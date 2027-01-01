/** Mapbox Vector Tile adapter for the format-neutral terrain semantic contract. */

import {
  classifyRings,
  VectorTile,
  type VectorTileFeature,
  type VectorTileLayer,
} from '@mapbox/vector-tile';
import Pbf from 'pbf';
import { TERRAIN_LEVELS_FROM_HEIGHT_TAG } from './building-heights';
import type { TerrainSemanticTileDecodeContext, TerrainSemanticTileDecoder } from './package-types';
import { polygonPointTest } from './polygon';
import {
  createEmptyTerrainSemanticTile,
  type TerrainBuildingAppearance,
  type TerrainBuildingFeature,
  type TerrainLandcoverFeature,
  type TerrainPlaceFeature,
  type TerrainPoiFeature,
  type TerrainSemanticLine,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  type TerrainStructureIdentity,
  type TerrainTransportationFeature,
  type TerrainWaterFeature,
} from './semantic-types';

export interface TerrainMvtSemanticDecoder extends TerrainSemanticTileDecoder {
  decode(data: Uint8Array, context: TerrainSemanticTileDecodeContext): TerrainSemanticTile;
}

type MvtPropertyValue = string | number | boolean;
type MvtProperties = Record<string, MvtPropertyValue>;

export interface TerrainMvtSemanticLayerNames {
  landcover: readonly string[];
  water: readonly string[];
  transportation: readonly string[];
  building: readonly string[];
  poi: readonly string[];
  /**
   * Place labels (settlements and districts), read whenever `poi` is requested, into the tile's
   * `places`. Absent or empty reads none.
   */
  place?: readonly string[];
  /**
   * Layers holding cliffs as lines (a land cover class of `cliff`), read with the land cover into
   * the tile's `cliffs`. Absent or empty reads none.
   */
  cliff?: readonly string[];
}

export interface TerrainMvtSemanticPropertyNames {
  landcoverClass: readonly string[];
  landcoverSubclass: readonly string[];
  landcoverDensity: readonly string[];
  waterClass: readonly string[];
  waterSubclass: readonly string[];
  waterWidth: readonly string[];
  transportationClass: readonly string[];
  transportationSubclass: readonly string[];
  transportationSurface: readonly string[];
  transportationLanes: readonly string[];
  transportationOneway: readonly string[];
  transportationLink: readonly string[];
  transportationService: readonly string[];
  transportationAccess: readonly string[];
  transportationLayer: readonly string[];
  transportationWidth: readonly string[];
  bridge: readonly string[];
  tunnel: readonly string[];
  tunnelFloorElevation: readonly string[];
  tunnelClearance: readonly string[];
  buildingClass: readonly string[];
  buildingSubclass: readonly string[];
  buildingHeight: readonly string[];
  buildingMinHeight: readonly string[];
  buildingLevels: readonly string[];
  buildingLayer: readonly string[];
  buildingName: readonly string[];
}

export interface TerrainMvtSemanticDecoderLimits {
  maxFeaturesPerTile?: number;
  maxGeometryPointsPerTile?: number;
}

export interface TerrainMvtSemanticDecoderOptions {
  layers?: Partial<TerrainMvtSemanticLayerNames>;
  properties?: Partial<TerrainMvtSemanticPropertyNames>;
  /** Convert source height/width properties into terrain world units. */
  linearUnitScale?: number;
  limits?: TerrainMvtSemanticDecoderLimits;
  /**
   * Land-cover layers that classify imagery rather than map outlines (a global land-cover raster
   * turned into polygons, as Protomaps' `landcover` layer is). Their features are decoded with
   * `evidence: 'classified'`, which lets finer tiles carry them beneath unmapped ground (see
   * classified-cover.ts). Default none; the Protomaps preset names `landcover`.
   */
  classifiedLandcoverLayers?: readonly string[];
}

const DEFAULT_LAYERS: TerrainMvtSemanticLayerNames = {
  landcover: ['landcover', 'aeroway'],
  water: ['water'],
  transportation: ['transportation', 'aeroway'],
  building: ['building'],
  poi: ['poi'],
  place: ['place'],
  cliff: [],
};

const PROTOMAPS_LAYERS: TerrainMvtSemanticLayerNames = {
  landcover: ['landcover', 'landuse'],
  water: ['water'],
  transportation: ['roads'],
  building: ['buildings'],
  poi: ['pois'],
  place: ['places'],
  // A cliff is a line of the `earth` layer, beside the land polygons.
  cliff: ['earth'],
};

const DEFAULT_PROPERTIES: TerrainMvtSemanticPropertyNames = {
  landcoverClass: ['kind', 'class', 'landuse', 'natural'],
  landcoverSubclass: ['kind_detail', 'subclass'],
  landcoverDensity: ['density'],
  waterClass: ['kind', 'class', 'waterway', 'natural'],
  waterSubclass: ['kind_detail', 'subclass'],
  waterWidth: ['width'],
  transportationClass: ['kind', 'class', 'highway', 'kind_detail'],
  transportationSubclass: ['kind_detail', 'subclass', 'highway'],
  transportationSurface: ['surface'],
  transportationLanes: ['lanes'],
  transportationOneway: ['oneway', 'is_oneway'],
  transportationLink: ['is_link', 'link'],
  transportationService: ['service'],
  transportationAccess: ['access'],
  transportationLayer: ['layer'],
  transportationWidth: ['width'],
  bridge: ['is_bridge', 'bridge'],
  tunnel: ['is_tunnel', 'tunnel'],
  tunnelFloorElevation: ['tunnel_floor_elevation'],
  tunnelClearance: ['tunnel_clearance', 'tunnel_height'],
  buildingClass: ['kind', 'class', 'building'],
  buildingSubclass: ['kind_detail', 'subclass', 'building:use', 'class', 'subtype'],
  buildingHeight: ['height', 'render_height', 'building:height'],
  buildingMinHeight: ['min_height', 'render_min_height', 'building:min_height'],
  buildingLevels: ['levels', 'building:levels'],
  buildingLayer: ['layer'],
  buildingName: ['name'],
};

interface DecodeBudget {
  features: number;
  points: number;
  maxFeatures: number;
  maxPoints: number;
}

function requirePositiveFinite(value: number, name: string): number {
  if (!Number.isFinite(value) || value <= 0) throw new Error(`${name} must be finite and positive`);
  return value;
}

function requirePositiveInteger(value: number, name: string): number {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive safe integer`);
  }
  return value;
}

function firstProperty(
  properties: MvtProperties,
  names: readonly string[],
): MvtPropertyValue | undefined {
  for (const name of names) {
    if (Object.hasOwn(properties, name)) return properties[name];
  }
  return undefined;
}

function stringProperty(
  properties: MvtProperties,
  names: readonly string[],
  fallback: string,
): string {
  const value = firstProperty(properties, names);
  if (typeof value === 'string' && value.trim().length > 0) return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return fallback;
}

function optionalStringProperty(
  properties: MvtProperties,
  names: readonly string[],
): string | undefined {
  const value = firstProperty(properties, names);
  if (typeof value === 'string' && value.trim().length > 0) return value.trim();
  return undefined;
}

function numberProperty(
  properties: MvtProperties,
  names: readonly string[],
  scale = 1,
): number | undefined {
  const value = firstProperty(properties, names);
  const number =
    typeof value === 'number'
      ? value
      : typeof value === 'string'
        ? Number.parseFloat(value)
        : Number.NaN;
  return Number.isFinite(number) ? number * scale : undefined;
}

function flagProperty(properties: MvtProperties, names: readonly string[]): boolean {
  const value = firstProperty(properties, names);
  if (value === undefined) return false;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  return !['', '0', 'false', 'no', 'none'].includes(value.trim().toLowerCase());
}

function featureId(feature: VectorTileFeature): string | number | undefined {
  return feature.id;
}

// Preserve only useful public classification tags, rather than copying arbitrary source data.
const STRUCTURE_TAGS = [
  'man_made',
  'historic',
  'building',
  'building:use',
  'tourism',
  'amenity',
  'power',
  'generator:source',
  'generator:type',
  'tower:type',
  'waterway',
  'bridge',
  'railway',
  'aeroway',
  'industrial',
  'religion',
  'denomination',
  'location',
  'lit',
  // What a mapped billboard or poster stand is (OSM advertising=*), for hosts that carry it.
  'advertising',
] as const;

function structureIdentity(properties: MvtProperties): TerrainStructureIdentity {
  const identity: TerrainStructureIdentity = {};
  const wikidata = optionalStringProperty(properties, ['wikidata']);
  if (wikidata !== undefined && /^Q[1-9][0-9]*$/.test(wikidata)) identity.wikidata = wikidata;
  const tags: Record<string, string> = {};
  for (const key of STRUCTURE_TAGS) {
    const value = optionalStringProperty(properties, [key]);
    if (value !== undefined) tags[key] = value;
  }
  if (Object.keys(tags).length) identity.tags = tags;
  const raw = firstProperty(properties, ['direction', 'building:direction']);
  const compass: Record<string, number> = {
    n: 0,
    ne: 45,
    e: 90,
    se: 135,
    s: 180,
    sw: 225,
    w: 270,
    nw: 315,
  };
  const bearing =
    typeof raw === 'string' && Object.hasOwn(compass, raw.toLowerCase())
      ? compass[raw.toLowerCase()]
      : Number(raw);
  if (raw !== undefined && Number.isFinite(bearing))
    identity.heading = ((180 - (bearing as number)) * Math.PI) / 180;
  return identity;
}

function consumeFeature(budget: DecodeBudget): void {
  budget.features++;
  if (budget.features > budget.maxFeatures) {
    throw new Error(`MVT semantic tile exceeds ${budget.maxFeatures} features`);
  }
}

function normalizedPoint(point: { x: number; y: number }, extent: number): TerrainSemanticPoint {
  return [point.x / extent, point.y / extent];
}

function normalizeLine(
  points: Array<{ x: number; y: number }>,
  extent: number,
  budget: DecodeBudget,
): TerrainSemanticLine {
  budget.points += points.length;
  if (budget.points > budget.maxPoints) {
    throw new Error(`MVT semantic tile exceeds ${budget.maxPoints} geometry points`);
  }
  return points.map((point) => normalizedPoint(point, extent));
}

function normalizeRing(
  points: Array<{ x: number; y: number }>,
  extent: number,
  budget: DecodeBudget,
): TerrainSemanticPoint[] {
  const ring = normalizeLine(points, extent, budget);
  const first = ring[0];
  const last = ring.at(-1);
  if (
    ring.length > 3 &&
    first !== undefined &&
    last !== undefined &&
    first[0] === last[0] &&
    first[1] === last[1]
  ) {
    ring.pop();
  }
  return ring;
}

function featureLines(feature: VectorTileFeature, budget: DecodeBudget): TerrainSemanticLine[] {
  if (feature.type !== 2) return [];
  return feature
    .loadGeometry()
    .map((line) => normalizeLine(line, feature.extent, budget))
    .filter((line) => line.length >= 2);
}

function featurePolygons(
  feature: VectorTileFeature,
  budget: DecodeBudget,
): TerrainSemanticPolygon[] {
  if (feature.type !== 3) return [];
  const classified = classifyRings(feature.loadGeometry());
  const polygons: TerrainSemanticPolygon[] = [];
  for (const rings of classified) {
    const [outer, ...holes] = rings.map((ring) => normalizeRing(ring, feature.extent, budget));
    if (outer === undefined || outer.length < 3) continue;
    const validHoles = holes.filter((hole) => hole.length >= 3);
    polygons.push({ outer, ...(validHoles.length > 0 ? { holes: validHoles } : {}) });
  }
  return polygons;
}

function forEachFeature(
  tile: VectorTile,
  layerNames: readonly string[],
  budget: DecodeBudget,
  visit: (feature: VectorTileFeature, layerName: string) => void,
): void {
  for (const layerName of layerNames) {
    const layer: VectorTileLayer | undefined = tile.layers[layerName];
    if (layer === undefined) continue;
    for (let index = 0; index < layer.length; index++) {
      consumeFeature(budget);
      visit(layer.feature(index), layerName);
    }
  }
}

function decodeLandcover(
  vectorTile: VectorTile,
  result: TerrainSemanticTile,
  layers: TerrainMvtSemanticLayerNames,
  properties: TerrainMvtSemanticPropertyNames,
  classified: ReadonlySet<string>,
  budget: DecodeBudget,
): void {
  forEachFeature(vectorTile, layers.landcover, budget, (feature, layerName) => {
    const polygons = featurePolygons(feature, budget);
    if (polygons.length === 0) return;
    const density = numberProperty(feature.properties, properties.landcoverDensity);
    const subclass = optionalStringProperty(feature.properties, properties.landcoverSubclass);
    const decoded: TerrainLandcoverFeature = {
      ...(featureId(feature) !== undefined ? { id: featureId(feature) } : {}),
      class: stringProperty(feature.properties, properties.landcoverClass, 'unknown'),
      ...(subclass !== undefined ? { subclass } : {}),
      polygons,
      ...(density !== undefined && density >= 0 ? { density } : {}),
      ...(optionalStringProperty(feature.properties, ['crop']) !== undefined
        ? { crop: optionalStringProperty(feature.properties, ['crop']) }
        : {}),
      ...(optionalStringProperty(feature.properties, ['trees']) !== undefined
        ? { trees: optionalStringProperty(feature.properties, ['trees']) }
        : {}),
      ...(feature.properties.irrigated !== undefined
        ? { irrigated: flagProperty(feature.properties, ['irrigated']) }
        : {}),
      ...(classified.has(layerName) ? { evidence: 'classified' as const } : {}),
    };
    result.landcover.push(decoded);
  });
}

/** Mapped cliffs, which a renderer paints with the land cover (`TerrainSemanticTile.cliffs`). */
function decodeCliffs(
  vectorTile: VectorTile,
  result: TerrainSemanticTile,
  layers: TerrainMvtSemanticLayerNames,
  properties: TerrainMvtSemanticPropertyNames,
  budget: DecodeBudget,
): void {
  const cliffs: TerrainSemanticLine[] = [];
  forEachFeature(vectorTile, layers.cliff ?? [], budget, (feature) => {
    if (stringProperty(feature.properties, properties.landcoverClass, '') === 'cliff')
      cliffs.push(...featureLines(feature, budget));
  });
  if (cliffs.length > 0) result.cliffs = cliffs;
}

function decodeWater(
  vectorTile: VectorTile,
  result: TerrainSemanticTile,
  layers: TerrainMvtSemanticLayerNames,
  properties: TerrainMvtSemanticPropertyNames,
  linearUnitScale: number,
  budget: DecodeBudget,
): void {
  forEachFeature(vectorTile, layers.water, budget, (feature) => {
    const polygons = featurePolygons(feature, budget);
    const lines = featureLines(feature, budget);
    if (polygons.length === 0 && lines.length === 0) return;
    const width = numberProperty(feature.properties, properties.waterWidth, linearUnitScale);
    const subclass = optionalStringProperty(feature.properties, properties.waterSubclass);
    const decoded: TerrainWaterFeature = {
      ...(featureId(feature) !== undefined ? { id: featureId(feature) } : {}),
      class: stringProperty(feature.properties, properties.waterClass, 'water'),
      ...(subclass !== undefined ? { subclass } : {}),
      ...(polygons.length > 0 ? { polygons } : {}),
      ...(lines.length > 0 ? { lines } : {}),
      ...(width !== undefined && width > 0 ? { width } : {}),
    };
    result.water.push(decoded);
  });
  result.water = withoutSeaDocks(result.water);
}

/**
 * The water without the docks mapped over the open sea: a harbor's berth (`waterway=dock`) lies on
 * the sea it is part of. Drawn as water of its own it was a second, still surface in the rivers'
 * color, a square on Valparaíso's bay. A dock the coastline leaves out keeps its water.
 */
function withoutSeaDocks(water: TerrainWaterFeature[]): TerrainWaterFeature[] {
  const isDock = (feature: TerrainWaterFeature): boolean =>
    feature.class === 'dock' || feature.subclass === 'dock';
  if (!water.some(isDock)) return water;
  const sea = water
    .filter((feature) => feature.class === 'ocean' || feature.class === 'sea')
    .flatMap((feature) => feature.polygons ?? [])
    .map(polygonPointTest);
  if (sea.length === 0) return water;
  return water.flatMap((feature) => {
    if (!isDock(feature) || !feature.polygons) return [feature];
    const polygons = feature.polygons.filter(({ outer }) => {
      const over = outer.filter((point) => sea.some((holds) => holds(point))).length;
      return over < outer.length * 0.75;
    });
    if (polygons.length === feature.polygons.length) return [feature];
    if (polygons.length > 0) return [{ ...feature, polygons }];
    const { polygons: _, ...rest } = feature;
    return feature.lines?.length ? [rest] : [];
  });
}

/**
 * A cable car, gondola or ski lift (OSM `aerialway=*`; Protomaps and OpenMapTiles file it with the
 * roads as `aerialway`). Nothing of it lies on the ground, and every reader of a tile's
 * transportation takes a way it does not know for a street: Cape Town's Table Mountain cableway was
 * asphalt up the cliff, with traffic on it.
 */
function isAerialway(
  properties: MvtProperties,
  names: Pick<TerrainMvtSemanticPropertyNames, 'transportationClass' | 'transportationSubclass'>,
): boolean {
  return (
    stringProperty(properties, names.transportationClass, '') === 'aerialway' ||
    optionalStringProperty(properties, names.transportationSubclass) === 'aerialway'
  );
}

function decodeTransportation(
  vectorTile: VectorTile,
  result: TerrainSemanticTile,
  layers: TerrainMvtSemanticLayerNames,
  properties: TerrainMvtSemanticPropertyNames,
  linearUnitScale: number,
  budget: DecodeBudget,
): void {
  forEachFeature(vectorTile, layers.transportation, budget, (feature) => {
    if (isAerialway(feature.properties, properties)) return;
    const lines = featureLines(feature, budget);
    if (lines.length === 0) return;
    const width = numberProperty(
      feature.properties,
      properties.transportationWidth,
      linearUnitScale,
    );
    const decoded: TerrainTransportationFeature = {
      ...structureIdentity(feature.properties),
      ...(optionalStringProperty(feature.properties, ['name', 'name:en']) !== undefined
        ? { name: optionalStringProperty(feature.properties, ['name', 'name:en']) }
        : {}),
      ...(featureId(feature) !== undefined ? { id: featureId(feature) } : {}),
      class: stringProperty(feature.properties, properties.transportationClass, 'road'),
      lines,
      ...(width !== undefined && width > 0 ? { width } : {}),
      ...(flagProperty(feature.properties, properties.bridge) ? { bridge: true } : {}),
      ...(flagProperty(feature.properties, properties.tunnel) ? { tunnel: true } : {}),
    };
    const subclass = optionalStringProperty(feature.properties, properties.transportationSubclass);
    const surface = optionalStringProperty(feature.properties, properties.transportationSurface);
    const lanes = numberProperty(feature.properties, properties.transportationLanes);
    const layer = numberProperty(feature.properties, properties.transportationLayer);
    if (subclass !== undefined) decoded.subclass = subclass;
    if (surface !== undefined) decoded.surface = surface;
    for (const [field, names] of [
      ['ref', ['ref', 'shield_text']],
      ['network', ['network']],
      ['shieldText', ['shield_text']],
      ['destination', ['destination', 'exit_to']],
      ['destinationRef', ['destination:ref']],
      ['destinationColour', ['destination:colour']],
      ['junctionRef', ['junction:ref']],
      ['maxspeed', ['maxspeed']],
    ] as const) {
      const value = firstProperty(feature.properties, names);
      if ((typeof value === 'string' || typeof value === 'number') && String(value).trim())
        decoded[field] = String(value).trim();
    }
    const service = optionalStringProperty(feature.properties, properties.transportationService);
    if (service !== undefined) decoded.service = service;
    const access = optionalStringProperty(feature.properties, properties.transportationAccess);
    if (access !== undefined) decoded.access = access;
    if (flagProperty(feature.properties, properties.transportationLink)) decoded.link = true;
    if (lanes !== undefined && Number.isSafeInteger(lanes) && lanes > 0) decoded.lanes = lanes;
    if (layer !== undefined) decoded.layer = layer;
    const floor = numberProperty(
      feature.properties,
      properties.tunnelFloorElevation,
      linearUnitScale,
    );
    const clearance = numberProperty(
      feature.properties,
      properties.tunnelClearance,
      linearUnitScale,
    );
    if (floor !== undefined) decoded.tunnelFloorElevation = floor;
    if (clearance !== undefined && clearance > 0) decoded.tunnelClearance = clearance;
    const oneway = firstProperty(feature.properties, properties.transportationOneway);
    if (oneway !== undefined) {
      decoded.oneway = flagProperty(feature.properties, properties.transportationOneway);
      // Normalize reverse one-ways once so fixtures and traffic agree on travel direction.
      if (String(oneway) === '-1') {
        decoded.oneway = true;
        decoded.lines = decoded.lines.map((line) => [...line].reverse());
      }
    } else if (subclass === 'motorway' || subclass === 'motorway_link') {
      // OSM motorways are implicitly one-way unless explicitly tagged otherwise.
      decoded.oneway = true;
    }
    result.transportation.push(decoded);
  });
}

function decodeBuildings(
  vectorTile: VectorTile,
  result: TerrainSemanticTile,
  layers: TerrainMvtSemanticLayerNames,
  properties: TerrainMvtSemanticPropertyNames,
  linearUnitScale: number,
  budget: DecodeBudget,
): void {
  forEachFeature(vectorTile, layers.building, budget, (feature) => {
    const polygons = featurePolygons(feature, budget);
    if (polygons.length === 0) return;
    const height = numberProperty(feature.properties, properties.buildingHeight, linearUnitScale);
    const minHeight = numberProperty(
      feature.properties,
      properties.buildingMinHeight,
      linearUnitScale,
    );
    const levels = numberProperty(feature.properties, properties.buildingLevels);
    const buildingClass = stringProperty(feature.properties, properties.buildingClass, 'building');
    const finer = optionalStringProperty(feature.properties, properties.buildingSubclass);
    // Where the class itself came from `class`, that property is not a finer one.
    const subclass = finer === buildingClass ? undefined : finer;
    const layer = numberProperty(feature.properties, properties.buildingLayer);
    const name = optionalStringProperty(feature.properties, properties.buildingName);
    const appearance = buildingAppearance(feature.properties);
    const decoded: TerrainBuildingFeature = {
      ...structureIdentity(feature.properties),
      ...(featureId(feature) !== undefined ? { id: featureId(feature) } : {}),
      class: buildingClass,
      ...(subclass !== undefined ? { subclass } : {}),
      ...(appearance !== undefined ? { appearance } : {}),
      polygons,
      ...(height !== undefined && height >= 0 ? { height } : {}),
      ...(minHeight !== undefined && minHeight >= 0 ? { minHeight } : {}),
      ...(levels !== undefined && levels >= 0 ? { levels } : {}),
      ...(layer !== undefined ? { layer } : {}),
      ...(name !== undefined ? { name } : {}),
    };
    const brand = optionalStringProperty(feature.properties, ['brand']);
    const brandId = optionalStringProperty(feature.properties, ['brand:wikidata', 'brand_id']);
    if (brand !== undefined) decoded.brand = brand;
    if (brandId !== undefined) decoded.brandId = brandId;
    result.buildings.push(decoded);
  });
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

/** What a map says a building looks like: Overture's field names, then OpenStreetMap's keys. */
function buildingAppearance(properties: MvtProperties): TerrainBuildingAppearance | undefined {
  let appearance: TerrainBuildingAppearance | undefined;
  for (const [field, names] of BUILDING_APPEARANCE) {
    const value = optionalStringProperty(properties, names)?.toLowerCase();
    if (value === undefined) continue;
    if ((field === 'roofColor' || field === 'wallColor') && !HEX_COLOR.test(value)) continue;
    appearance ??= {};
    appearance[field] = value;
  }
  return appearance;
}

const BUILDING_APPEARANCE: ReadonlyArray<
  readonly [keyof TerrainBuildingAppearance, readonly string[]]
> = [
  ['roofShape', ['roof_shape', 'roof:shape']],
  ['roofColor', ['roof_color', 'roof:colour']],
  ['roofMaterial', ['roof_material', 'roof:material']],
  ['wallColor', ['facade_color', 'building:colour']],
  ['wallMaterial', ['facade_material', 'building:material']],
];

/** Scripts written without spaces between words, and so without one where a run of them ends. */
const UNSPACED_SCRIPTS: ReadonlySet<string> = new Set(['Han', 'Hiragana', 'Katakana']);

/**
 * A POI's whole name. Protomaps cuts a name that mixes scripts into runs (`name`, `name2`,
 * `name3`, each with its `script*`; a Latin run has none) and drops what separated them, so
 * CoCo壱番屋 arrives as `CoCo` + `壱番屋`. Rejoin the runs: tight beside Han and kana, where
 * Japanese writes no space (322 of 395 such boundaries in the Kyoto extract had none), and with a
 * space between any other scripts. A name with no runs falls back to `name:en`.
 */
function poiName(properties: MvtProperties): string | undefined {
  let text: string | undefined;
  let previous = '';
  for (const [name, script] of [
    ['name', 'script'],
    ['name2', 'script2'],
    ['name3', 'script3'],
  ] as const) {
    const value = optionalStringProperty(properties, [name]);
    if (value === undefined) continue;
    const current = optionalStringProperty(properties, [script]) ?? 'Latin';
    if (text === undefined) text = value;
    else
      text += `${UNSPACED_SCRIPTS.has(previous) || UNSPACED_SCRIPTS.has(current) ? '' : ' '}${value}`;
    previous = current;
  }
  return text ?? optionalStringProperty(properties, ['name:en']);
}

function decodePois(
  vectorTile: VectorTile,
  result: TerrainSemanticTile,
  layers: TerrainMvtSemanticLayerNames,
  linearUnitScale: number,
  budget: DecodeBudget,
): void {
  const pois: TerrainPoiFeature[] = [];
  forEachFeature(vectorTile, layers.poi, budget, (feature) => {
    if (feature.type !== 1) return;
    for (const line of feature.loadGeometry()) {
      for (const point of normalizeLine(line, feature.extent, budget)) {
        const properties = feature.properties;
        const poi: TerrainPoiFeature = {
          ...structureIdentity(properties),
          ...(featureId(feature) !== undefined ? { id: featureId(feature) } : {}),
          class: stringProperty(
            properties,
            [
              'kind',
              'class',
              'amenity',
              'shop',
              'natural',
              'highway',
              'man_made',
              'historic',
              'power',
            ],
            'unknown',
          ),
          point,
        };
        const name = poiName(properties);
        if (name !== undefined) poi.name = name;
        const latin = optionalStringProperty(properties, ['name:en']);
        if (latin !== undefined && latin !== name) poi.nameLatin = latin;
        for (const [field, names] of [
          ['subclass', ['kind_detail', 'subclass']],
          ['brand', ['brand']],
          ['brandId', ['brand:wikidata', 'brand_id']],
          ['leafType', ['leaf_type', 'leafType']],
          ['species', ['species', 'species:en']],
          ['genus', ['genus']],
          ['ref', ['ref']],
          ['exitTo', ['exit_to', 'destination']],
        ] as const) {
          const value = optionalStringProperty(properties, names);
          if (value !== undefined) poi[field] = value;
        }
        const stop = firstProperty(properties, ['stop']);
        const ref = firstProperty(properties, ['ref']);
        if (typeof ref === 'number' && Number.isFinite(ref)) poi.ref = String(ref);
        if (stop === 'all' || stop === 'minor') poi.stop = stop;
        const layer = numberProperty(properties, ['layer']);
        if (layer !== undefined) poi.layer = layer;
        if (flagProperty(properties, ['bridge', 'is_bridge'])) poi.bridge = true;
        if (flagProperty(properties, ['tunnel', 'is_tunnel'])) poi.tunnel = true;
        for (const [field, names, scale] of [
          ['height', ['height'], linearUnitScale],
          ['crownDiameter', ['diameter_crown', 'crown_diameter'], linearUnitScale],
          ['capacity', ['capacity'], 1],
        ] as const) {
          const value = numberProperty(properties, names, scale);
          if (value !== undefined && value > 0) poi[field] = value;
        }
        pois.push(poi);
      }
    }
  });
  if (pois.length > 0) result.pois = pois;
}

/**
 * Kinds of place label kept: settlements and their districts. Countries, states, counties and
 * other administrative labels name too much ground to say where a viewer is, and seas, islands
 * and the like are not places people live.
 */
const PLACE_KINDS: ReadonlySet<string> = new Set([
  // Protomaps' kinds (the finer `kind_detail` comes along as the subclass).
  'locality',
  'neighbourhood',
  'macrohood',
  // OpenMapTiles' classes.
  'city',
  'town',
  'village',
  'hamlet',
  'isolated_dwelling',
  'suburb',
  'quarter',
  'borough',
]);

function decodePlaces(
  vectorTile: VectorTile,
  result: TerrainSemanticTile,
  layers: TerrainMvtSemanticLayerNames,
  budget: DecodeBudget,
): void {
  const places: TerrainPlaceFeature[] = [];
  forEachFeature(vectorTile, layers.place ?? [], budget, (feature) => {
    if (feature.type !== 1) return;
    const properties = feature.properties;
    const kind = optionalStringProperty(properties, ['kind', 'class', 'place']);
    if (kind === undefined || !PLACE_KINDS.has(kind)) return;
    const name = poiName(properties);
    if (name === undefined) return;
    const subclass = optionalStringProperty(properties, ['kind_detail', 'subclass']);
    const latin = optionalStringProperty(properties, ['name:en', 'name:latin']);
    const population = numberProperty(properties, ['population']);
    for (const line of feature.loadGeometry())
      for (const point of normalizeLine(line, feature.extent, budget))
        places.push({
          ...(featureId(feature) !== undefined ? { id: featureId(feature) } : {}),
          class: kind,
          ...(subclass !== undefined && subclass !== kind ? { subclass } : {}),
          point,
          name,
          ...(latin !== undefined && latin !== name ? { nameLatin: latin } : {}),
          ...(population !== undefined && population > 0 ? { population } : {}),
        });
  });
  if (places.length > 0) result.places = places;
}

/** Decode configured MVT source layers into renderer-neutral tile-local semantic geometry. */
export function createTerrainMvtSemanticDecoder(
  options: TerrainMvtSemanticDecoderOptions = {},
): TerrainMvtSemanticDecoder {
  const layers: TerrainMvtSemanticLayerNames = { ...DEFAULT_LAYERS, ...options.layers };
  const properties: TerrainMvtSemanticPropertyNames = {
    ...DEFAULT_PROPERTIES,
    ...options.properties,
  };
  const linearUnitScale = requirePositiveFinite(options.linearUnitScale ?? 1, 'linearUnitScale');
  const classified = new Set(options.classifiedLandcoverLayers ?? []);
  const maxFeatures = requirePositiveInteger(
    options.limits?.maxFeaturesPerTile ?? 100_000,
    'maxFeaturesPerTile',
  );
  const maxPoints = requirePositiveInteger(
    options.limits?.maxGeometryPointsPerTile ?? 2_000_000,
    'maxGeometryPointsPerTile',
  );
  return {
    decode(data: Uint8Array, context: TerrainSemanticTileDecodeContext): TerrainSemanticTile {
      if (context.encoding !== 'mvt') {
        throw new Error(`MVT semantic decoder cannot decode ${context.encoding}`);
      }
      const vectorTile = new VectorTile(new Pbf(data));
      const result = createEmptyTerrainSemanticTile();
      const budget: DecodeBudget = { features: 0, points: 0, maxFeatures, maxPoints };
      if (context.content === 'landcover' || context.content === 'all') {
        decodeLandcover(vectorTile, result, layers, properties, classified, budget);
        decodeCliffs(vectorTile, result, layers, properties, budget);
        if (context.content === 'landcover') return result;
      }
      const requested = new Set(context.layers);
      if (requested.has('water')) {
        decodeWater(vectorTile, result, layers, properties, linearUnitScale, budget);
      }
      if (requested.has('transportation')) {
        decodeTransportation(vectorTile, result, layers, properties, linearUnitScale, budget);
      }
      if (requested.has('poi')) {
        decodePois(vectorTile, result, layers, linearUnitScale, budget);
        decodePlaces(vectorTile, result, layers, budget);
      }
      if (requested.has('building')) {
        decodeBuildings(vectorTile, result, layers, properties, linearUnitScale, budget);
      }
      return result;
    },
  };
}

/**
 * Last zoom level of the Protomaps basemap's `landcover` layer: a global land-cover
 * classification generalized to polygons (forest, scrub, grassland, barren, glacier, farmland,
 * urban area), complete over land. Finer tiles hold OpenStreetMap's `landuse` alone, which is
 * empty wherever nobody mapped the land (a z13 tile of southern Madagascar's spiny thicket has no
 * land polygon at all, where its z7 ancestor says scrub).
 */
export const PROTOMAPS_CLASSIFIED_LANDCOVER_MAX_LEVEL = 7;

/** First zoom level at which the Protomaps basemap writes building heights unrounded. */
const PROTOMAPS_EXACT_HEIGHT_LEVEL = 15;
/** Meters to a storey and of roof that the Protomaps basemap turns a level count into. */
const PROTOMAPS_STOREY = 3;
const PROTOMAPS_ROOF = 2;
/**
 * The most storeys read back out of a height, the last under 100 m. Past it a height of the
 * basemap's shape is mostly a mapped height that happens to have it: over 100 m, 10 of 52
 * heights round the Las Vegas Strip had it and 7 of 22 in downtown Seattle, no more than chance
 * gives a whole number of meters (one in three), where from 20 to 100 m 92 of 114 and 590 of 650
 * did. (Sydney maps its towers in levels: 42 of 52 over 100 m.)
 */
const PROTOMAPS_LEVELS_MAX = 32;

/**
 * The level count a Protomaps height was written from, when it has that shape: a whole building
 * standing on the ground, `height` (meters, once `scale` is taken out) exactly 3 per storey plus
 * 2, from one storey to `PROTOMAPS_LEVELS_MAX`.
 */
function protomapsLevels(feature: TerrainBuildingFeature, scale: number): number | undefined {
  if (feature.height === undefined || feature.levels !== undefined) return undefined;
  if (feature.class === 'building_part' || (feature.minHeight ?? 0) > 0) return undefined;
  const levels = (feature.height / scale - PROTOMAPS_ROOF) / PROTOMAPS_STOREY;
  const whole = Math.round(levels);
  if (whole < 1 || whole > PROTOMAPS_LEVELS_MAX || Math.abs(levels - whole) > 1e-6)
    return undefined;
  return whole;
}

/**
 * Preset matching the `world.pmtiles` Protomaps basemap this repo's sample package ships.
 *
 * The basemap writes a building mapped with `building:levels` and no `height` as
 * `height = levels * 3 + 2` meters and drops the count: most heights it carries are level counts
 * (Seattle 70%, Las Vegas 79%, Sydney 96% of a city centre's). Read as a measurement, 8 m drew
 * a two-storey house as three of a house style's 2.9 m floors. So from zoom 15, where heights
 * are unrounded, a whole building's height of that shape gets its count back as `levels` and
 * keeps the height (the roof is fitted within it), tagged `TERRAIN_LEVELS_FROM_HEIGHT_TAG`. A
 * height mapped as such that happens to have the shape gets the count too: storeys of 3 m under
 * a 2 m roof, as likely a reading as any. Coarser tiles' heights are rounded to 5 or 10 m and
 * are left as they are.
 */
export function createProtomapsTerrainMvtDecoder(
  options: Omit<TerrainMvtSemanticDecoderOptions, 'layers'> & {
    layers?: Partial<TerrainMvtSemanticLayerNames>;
  } = {},
): TerrainMvtSemanticDecoder {
  const decoder = createTerrainMvtSemanticDecoder({
    ...options,
    layers: { ...PROTOMAPS_LAYERS, ...options.layers },
    classifiedLandcoverLayers: options.classifiedLandcoverLayers ?? ['landcover'],
  });
  const scale = options.linearUnitScale ?? 1;
  return {
    decode(data, context) {
      const result = decoder.decode(data, context);
      if (result.buildings.length === 0) return result;
      if (context.address.level < PROTOMAPS_EXACT_HEIGHT_LEVEL) {
        result.buildingsGeneralized = true;
        return result;
      }
      for (const feature of result.buildings) {
        const levels = protomapsLevels(feature, scale);
        if (levels === undefined) continue;
        feature.levels = levels;
        feature.tags = { ...feature.tags, [TERRAIN_LEVELS_FROM_HEIGHT_TAG]: 'protomaps' };
      }
      return result;
    },
  };
}
