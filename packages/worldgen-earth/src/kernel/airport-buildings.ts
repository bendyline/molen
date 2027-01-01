/**
 * The buildings of an airport: a glass terminal with halls standing out of its roof, the pier its
 * gates stand along, a regional airport's smaller terminal, an airfield's one-storey one, cargo
 * sheds, hangars and the plain sheds between them.
 *
 * A basemap gives an airport's buildings no class, so by the ordinary rules a terminal is a block
 * of its region's flats. The Earth binding tags them (`AIRPORT_BUILDING_TAG`, see airport-tags.ts)
 * and each kind has a style of its own here, the same near by and far off: semantic-adapter.ts
 * applies it before any regional rule, and distant-looks.ts gives a shell the same style's colors.
 * Halls arrive as points with a size (`AIRPORT_HALL_CLASS`) and become raised buildings standing
 * on the terminal's roof.
 *
 * Related files: airport-tags.ts, airside-kit.ts (jet bridges, towers, equipment, hangar doors),
 * content/worldgen/styles/airport (the styles).
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import type { TerrainSemanticTile } from '@bendyline/molen-terrain/kernel';
import type { BuildingRequest, ResolvedStylePack, Vec2 } from '@bendyline/molen-worldgen/kernel';
import { AIRPORT_HALL_CLASS, AIRPORT_HALL_TAG, type AirportBuildingKind } from './airport-tags';
import type { TileGeometry } from './semantic-adapter';

const STYLE = 'molen.worldgen.airport.';

const STYLES: Readonly<Record<AirportBuildingKind, string>> = {
  terminal: `${STYLE}terminal`,
  pier: `${STYLE}pier`,
  'terminal-regional': `${STYLE}terminal_regional`,
  'terminal-small': `${STYLE}terminal_small`,
  cargo: `${STYLE}cargo`,
  hangar: `${STYLE}hangar`,
  tower: `${STYLE}terminal_small`,
  shed: `${STYLE}shed`,
};
/** A hall with walls of glass under a wide roof, and the narrower lantern over a pier. */
const HALL_STYLE = `${STYLE}hall`;
const LANTERN_STYLE = `${STYLE}lantern`;
/** Halls narrower than this are lanterns, meters. */
const HALL_WIDTH = 26;
/** How far a hall's walls start below the roof it stands on, so that no gap shows. */
const HALL_SUNK = 0.8;

/** The style an airport building of this kind is drawn in, if the pack has it. */
export function airportBuildingStyle(
  kind: AirportBuildingKind,
  styles: ResolvedStylePack['archstyles'],
): string | undefined {
  return styles[STYLES[kind]] === undefined ? undefined : STYLES[kind];
}

/**
 * Make a request the airport building it was tagged as. Terminals keep the inside of the `terminal`
 * use, and are built ahead of the tile's other buildings: they are what a visitor stands before.
 */
export function applyAirportBuilding(
  request: BuildingRequest,
  kind: AirportBuildingKind,
  styles: ResolvedStylePack['archstyles'],
): void {
  const style = airportBuildingStyle(kind, styles);
  if (style !== undefined) request.style = style;
  const passenger = kind === 'pier' || kind.startsWith('terminal');
  request.labels = [
    `airport_${kind.replace('-', '_')}`,
    ...(passenger ? ['terminal'] : []),
    ...request.labels,
  ];
  if (passenger) request.interiorLabels = ['terminal', ...(request.interiorLabels ?? [])];
  request.night = { row: passenger ? 'late' : 'work' };
  if (kind !== 'shed') request.priority = 1;
}

/** The halls on this tile's terminals, as buildings standing on their roofs. */
export function airportHallRequests(
  tile: TerrainSemanticTile,
  geom: TileGeometry,
  styles: ResolvedStylePack['archstyles'],
): BuildingRequest[] {
  if (geom.levelBelowMax > 1) return [];
  const requests: BuildingRequest[] = [];
  for (const poi of tile.pois ?? []) {
    if (poi.class !== AIRPORT_HALL_CLASS) continue;
    const [u, v] = poi.point;
    if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
    const [length, width, base, rise] = (poi.tags?.[AIRPORT_HALL_TAG] ?? '')
      .split(',')
      .map(Number) as [number, number, number, number];
    if (!(length > 0) || !(width > 0) || !(base > 0) || !(rise > 0)) continue;
    const style = width < HALL_WIDTH ? LANTERN_STYLE : HALL_STYLE;
    if (styles[style] === undefined) continue;
    const yaw = poi.heading ?? 0;
    const along: Vec2 = [dmath.sin(yaw), dmath.cos(yaw)];
    const x = u * geom.size,
      z = v * geom.size;
    const corner = (a: number, b: number): Vec2 => [
      x + along[0] * a * (length / 2) - along[1] * b * (width / 2),
      z + along[1] * a * (length / 2) + along[0] * b * (width / 2),
    ];
    requests.push({
      identity: `f:${poi.id ?? `hall:${x}:${z}`}`,
      labels: ['airport_hall'],
      style,
      priority: 1,
      outline: [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)],
      minHeight: base - HALL_SUNK,
      height: base + rise,
      night: { row: 'late' },
    });
  }
  return requests;
}
