/**
 * What an airport's facility data leaves in a semantic tile for the stages that draw it: which
 * buildings are terminals, piers and hangars, where the aircraft stands and jet bridges are, and
 * where the control tower, floodlight masts and windsocks stand. The Earth binding writes them
 * (`airport-facilities.ts`, from the earth pack's `airports/facilities`), the worldgen adapter
 * reads them (`airport-buildings.ts`, `airside-kit.ts`). They travel as ordinary tile features
 * with these tags and classes, like a map override's, so they need no protocol of their own and
 * every stage that does not know them passes them by.
 */

/** On a building of an airport: its {@link AirportBuildingKind}. */
export const AIRPORT_BUILDING_TAG = 'molen:airport';

/**
 * What an airport building is. `terminal` is a large airport's passenger terminal and `pier` the
 * narrow arm its gates stand along; `terminal-regional` and `terminal-small` those of a regional
 * airport and an airfield; `shed` an airfield building the map says nothing about.
 */
export type AirportBuildingKind =
  | 'terminal'
  | 'pier'
  | 'terminal-regional'
  | 'terminal-small'
  | 'cargo'
  | 'hangar'
  | 'tower'
  | 'shed';

const KINDS: ReadonlySet<string> = new Set([
  'terminal',
  'pier',
  'terminal-regional',
  'terminal-small',
  'cargo',
  'hangar',
  'tower',
  'shed',
] satisfies AirportBuildingKind[]);

/** The kind of airport building a feature was tagged as, if any. */
export function airportBuildingKind(feature: {
  tags?: Readonly<Record<string, string>>;
}): AirportBuildingKind | undefined {
  const kind = feature.tags?.[AIRPORT_BUILDING_TAG];
  return kind !== undefined && KINDS.has(kind) ? (kind as AirportBuildingKind) : undefined;
}

/**
 * Transportation subclass of an aircraft stand: a line from where the nose stops, back along the
 * aircraft's axis. The surface paints it as a lead-in line.
 */
export const AIRPORT_STAND_SUBCLASS = 'parking_position';
/** On a stand: `gate`, `remote`, `cargo` or `light`. */
export const AIRPORT_STAND_TAG = 'molen:stand';
/** On a stand: the {@link StandAircraft} parked on it; absent on an empty one. */
export const AIRPORT_STAND_AIRCRAFT_TAG = 'molen:aircraft';
/** On a stand with a jet bridge at its door. */
export const AIRPORT_STAND_BRIDGED_TAG = 'molen:bridged';
/** On a stand where a scene plays the loading: the kit leaves that scene's vehicles to it. */
export const AIRPORT_STAND_WORKED_TAG = 'molen:worked';

/** Transportation subclass of a jet bridge: a line from the terminal's wall to the cab's face. */
export const AIRPORT_BRIDGE_SUBCLASS = 'jet_bridge';
/** On a jet bridge: the compass bearing its cab faces, degrees (square to the aircraft's side). */
export const AIRPORT_BRIDGE_CAB_TAG = 'molen:cab';

/** POI class of a control tower; `height` is its top. */
export const AIRPORT_TOWER_CLASS = 'airport_tower';
/** POI class of an apron floodlight mast. */
export const AIRPORT_MAST_CLASS = 'airport_mast';
/** POI class of a windsock. */
export const AIRPORT_WINDSOCK_CLASS = 'airport_windsock';
/**
 * POI class of a hall standing out of a terminal's roof. `heading` is its long axis (radians about
 * +Y, as any POI's), and {@link AIRPORT_HALL_TAG} its size.
 */
export const AIRPORT_HALL_CLASS = 'airport_hall';
/** On a hall: `"length,width,base,rise"` in meters, the base above the ground. */
export const AIRPORT_HALL_TAG = 'molen:hall';

/** The size of aircraft a stand takes, by the span it leaves room for. */
export type StandAircraft = 'widebody' | 'narrowbody' | 'regional' | 'light';

/** Length, span and fuselage half-width a stand of each size is laid out for, meters. */
export const STAND_AIRCRAFT: Readonly<
  Record<StandAircraft, { length: number; span: number; fuselage: number }>
> = {
  widebody: { length: 63, span: 60, fuselage: 3 },
  narrowbody: { length: 38, span: 36, fuselage: 2 },
  regional: { length: 30, span: 28.6, fuselage: 1.5 },
  light: { length: 9, span: 11, fuselage: 0.7 },
};

/** The largest class of aircraft that fits a stand leaving `span` meters. */
export function standAircraftFor(span: number): StandAircraft {
  return span >= 52 ? 'widebody' : span >= 34 ? 'narrowbody' : span >= 24 ? 'regional' : 'light';
}
