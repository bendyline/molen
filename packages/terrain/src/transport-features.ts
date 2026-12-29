/**
 * Three-free transport classification rules shared by the surface painter and kernel-side
 * transport graphs, so simulated lanes land exactly on painted lanes.
 */
import type { TerrainTransportationFeature } from './semantic-types';
import { carriagewayWidth } from './semantic-widths';

/** Painter/simulation class of a transportation feature. */
export type TransportKind = 'street' | 'service' | 'path' | 'rail' | 'motorway';

/** Height of a painted street surface above the rendered terrain, in metres. */
export const ROAD_SURFACE_LIFT = 0.32;
/** Height of a painted path surface above the rendered terrain, in metres. */
export const PATH_SURFACE_LIFT = 0.43;
/**
 * Height of water mapped as a line (a stream, a ditch, a narrow canal) above the rendered terrain,
 * in metres: over the land cover (0.18), so it lies in the grass, and under every street and path,
 * so one that crosses it with no bridge mapped carries over it as over a culvert.
 */
export const WATERWAY_SURFACE_LIFT = 0.24;
/** Extra height the painter adds to a bridge road's nominal elevation, in metres. */
export const BRIDGE_SURFACE_LIFT = 4;

/** Airside pavement has its own markings and must never enter the street/parking network. */
export function isAeroway(feature: TerrainTransportationFeature): boolean {
  return (
    /^(aeroway|runway|taxiway|taxilane|parking_position)$/.test(feature.class) ||
    /^(runway|taxiway|taxilane|parking_position)$/.test(feature.subclass ?? '') ||
    feature.tags?.aeroway !== undefined
  );
}

/**
 * A farm or forest track (OSM `highway=track`): a single-lane way for tractors and forestry
 * vehicles, drawn as dirt with wheel ruts. Protomaps files it with footpaths (`kind: path`,
 * `kind_detail: track`); OpenMapTiles gives it a class of its own.
 */
export function isTrackTransport(feature: TerrainTransportationFeature): boolean {
  return (
    feature.class === 'track' || feature.subclass === 'track' || feature.tags?.highway === 'track'
  );
}

/** Width in metres of a track without a mapped width: one vehicle, its ruts and verges. */
export const TRACK_WIDTH = 3;

/** Surfaces a track can be paved with (grade1 concrete plates, an asphalted farm lane). */
const PAVED_SURFACE =
  /^(paved|asphalt|chipseal|concrete|paving_stones|sett|cobblestone|unhewn_cobblestone|bricks|metal|wood)/;

/**
 * Whether a way is drawn unpaved: its `surface` tag says dirt, gravel or the like, or it is a track
 * whose surface is not tagged paved. Tiles rarely carry `surface` (Protomaps never does), so an
 * untagged track is dirt.
 */
export function isUnpavedTransport(feature: TerrainTransportationFeature): boolean {
  const surface = feature.surface ?? '';
  if (/dirt|ground|gravel|sand|unpaved|earth/.test(surface)) return true;
  return isTrackTransport(feature) && !PAVED_SURFACE.test(surface);
}

/**
 * Classify a feature from its class, subclass and service tags. Tracks are paths, in any schema,
 * and so is the platform of a bus or tram stop (Protomaps `other`/`platform`), which taken for a
 * street lay 6 m of asphalt along the avenue it stands in.
 */
export function transportKind(feature: TerrainTransportationFeature): TransportKind {
  const tag = `${feature.class} ${feature.subclass ?? ''} ${feature.service ?? ''}`.toLowerCase();
  if (/rail|tram|train/.test(tag)) return 'rail';
  if (
    /path|foot|cycle|pedestrian|steps|trail|bridle|platform/.test(tag) ||
    isTrackTransport(feature)
  )
    return 'path';
  if (/service|parking|driveway|alley/.test(tag)) return 'service';
  if (/motorway|freeway|highway/.test(tag)) return 'motorway';
  return 'street';
}

/**
 * A railway line that carries no track: a station's or platform's outline, or a line abandoned,
 * proposed or still being built. Protomaps files them with the tracks (`kind: rail`), and read as
 * track, the outline of Seattle's King Street Station was a railway for every street bridge over
 * the yard to clear.
 */
export function isTracklessRail(
  feature: Pick<TerrainTransportationFeature, 'class' | 'subclass'>,
): boolean {
  return /abandon|razed|proposed|construction|station|platform|halt|dismantled/.test(
    (feature.subclass ?? feature.class).toLowerCase(),
  );
}

/** True for slip roads and ramps. */
export function isTransportLink(feature: TerrainTransportationFeature): boolean {
  return feature.link === true || /(?:_link|ramp)$/.test(feature.subclass ?? '');
}

/** Conservative arterial cue for decorative junction controls; local tags beat broad classes. */
export function isArterialRoad(category: string, width: number): boolean {
  if (/^(residential|living_street|living|service|tertiary|unclassified)$/.test(category))
    return false;
  return /^(primary|secondary|trunk)$/.test(category) || width >= 10;
}

/**
 * Merge features whose properties are identical (ignoring `id`, and `access`, which says who may
 * use a way and not what it looks like), concatenating their lines.
 * Protomaps splits one road into many features; grouping lets fragments join end to end.
 */
export function groupTransportationFeatures(
  features: readonly TerrainTransportationFeature[],
): TerrainTransportationFeature[] {
  const groups = new Map<string, TerrainTransportationFeature>();
  for (const feature of features) {
    const { id: _id, access: _access, lines, ...properties } = feature;
    const key = JSON.stringify(properties);
    const group = groups.get(key);
    if (group) group.lines.push(...lines);
    else groups.set(key, { ...feature, lines: [...lines] });
  }
  return [...groups.values()];
}

/** Carriageway width in metres, matching the painter (capped at 80 m). */
export function transportWidth(
  feature: TerrainTransportationFeature,
  kind: TransportKind = transportKind(feature),
  scale = 1,
): number {
  const width =
    feature.width ??
    (kind === 'path'
      ? isTrackTransport(feature)
        ? TRACK_WIDTH
        : 2.4
      : kind === 'service'
        ? 4.5
        : feature.lanes
          ? Math.min(12, feature.lanes) * 3.2
          : carriagewayWidth(feature.subclass ?? feature.class, {
              link: isTransportLink(feature),
              oneway: feature.oneway === true,
            })) * scale;
  return Math.min(80, width);
}

/**
 * Total lane count across both directions, matching the painted lane lines. A two-way residential
 * street is two lanes however wide: what it has over them is parking (curb-parking.ts).
 */
export function inferLaneCount(feature: TerrainTransportationFeature, width: number): number {
  if (feature.lanes !== undefined) return feature.lanes;
  if (
    feature.oneway !== true &&
    /^(residential|living_street|unclassified)$/.test(feature.subclass ?? feature.class)
  )
    return 2;
  return Math.max(2, Math.round(width / 3.3));
}

/** Nominal painted surface elevation above terrain (bridges add {@link BRIDGE_SURFACE_LIFT}). */
export function transportSurfaceLift(kind: TransportKind, bridge = false): number {
  return (
    (kind === 'path' ? PATH_SURFACE_LIFT : ROAD_SURFACE_LIFT) + (bridge ? BRIDGE_SURFACE_LIFT : 0)
  );
}

/** Whether the painter draws this feature at all (tunnels, crossings and unstyled sidewalks are skipped). */
export function isPaintedTransport(
  feature: TerrainTransportationFeature,
  options: { sidewalks: boolean },
): boolean {
  return !(
    isAeroway(feature) ||
    feature.tunnel ||
    feature.class === 'ferry' ||
    feature.subclass === 'ferry' ||
    (feature.subclass === 'sidewalk' && !options.sidewalks) ||
    feature.subclass === 'crossing'
  );
}
