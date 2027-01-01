/**
 * What the Earth view reports about a mapped building or landmark (`view.buildingAt`,
 * `view.buildings`, `view.survey`): plain data in latitude and longitude. It imports nothing, so
 * the pure `/sites` entry can name it without bringing the view's own types along.
 *
 * Related: buildings.ts (converts worldgen's hits to these), overrides.ts (re-exports them),
 * sites/survey.ts (`EarthSurvey.buildings`).
 */

/** A mapped building or landmark at a place: see `EarthView.buildingAt`. */
export interface EarthBuildingHit {
  /** A footprint of the map (a host's own building included), or a placed landmark model. */
  kind: 'building' | 'landmark';
  /** The map feature's id, or the landmark placement's. */
  id: string;
  name?: string;
  /** What the map says it is (`school`, `warehouse`, `building`). */
  class?: string;
  /** Outer rings as `[longitude, latitude]` points, one per mapped piece. */
  outlines: [longitude: number, latitude: number][][];
  /** WGS84 `[west, south, east, north]`. */
  bounds: [west: number, south: number, east: number, north: number];
  /** What the map says, meters: absent where it says nothing, and for a landmark (see `top`). */
  height?: number;
  levels?: number;
  /**
   * How high what is drawn there reaches, meters above sea level (`EarthView.groundHeight`'s
   * datum): the roof of the building or of its highest part, mapped height or not, or the top of a
   * landmark's model. Absent until its tile's buildings are generated.
   */
  top?: number;
  /** Meters from the place asked about; 0 inside it. */
  distance: number;
  /** For a building an override placed: that override's id. */
  override?: string;
  /** For a landmark: where it is anchored, `[longitude, latitude]`. */
  anchor?: [longitude: number, latitude: number];
  /** Plan area, square meters: the footprint less its courtyards, or a landmark's extent. */
  area?: number;
  /**
   * The map tags the footprint kept (`building`, `building:use`, `aeroway`, `amenity`…; see the
   * Earth view guide), without molen's own `molen:` ones.
   */
  tags?: Readonly<Record<string, string>>;
  /**
   * What the generated building is for, as worldgen argued it from the map (`station`, `mall`,
   * `hotel`, `school`, `terminal`…): absent until its tile's buildings are generated, and where
   * nothing argued for one.
   */
  use?: string;
  /**
   * The land the generated building stands on, as worldgen read the map's land cover for it
   * (`aerodrome`, `residential`, `commercial`, `industrial`, `retail`…): absent until its tile's
   * buildings are generated, and where no land use is mapped around it.
   */
  land?: string;
  /** Present only when a walker can go in: the building's rooms (see the Building interiors guide). */
  interior?: EarthBuildingInterior;
}

/** The rooms of a building a walker can enter: see {@link EarthBuildingHit.interior}. */
export interface EarthBuildingInterior {
  /** The interior catalog profile its rooms are laid out by (`station`, `supermarket`…). */
  profile: string;
  /** Its rooms are built and drawn now (they are built as a walker comes near). */
  loaded: boolean;
  /** The door nearest the place asked about; absent where the way in is an open doorway. */
  door?: EarthBuildingDoor;
}

/** A building's door: see {@link EarthBuildingInterior.door}. */
export interface EarthBuildingDoor {
  /** What the interact key's `door` reports, and `interactable()` names. */
  id: string;
  /** The middle of its threshold. */
  latitude: number;
  longitude: number;
  /** Compass heading of the way in (radians): a walker facing it walks through the door. */
  heading: number;
  /** Open or opening. */
  open: boolean;
  /** Its rooms could not be built, so it stays shut. */
  locked: boolean;
}
