/**
 * The map facts around a place that fitting a site needs (`EarthView.survey`): the roads, paths,
 * railways and runways as drawn, water, mapped buildings, landmarks (loaded or not) and the
 * overrides already standing. Plain data in `[longitude, latitude]`, so a host can keep it, send it
 * to a worker or build one by hand for a test, and `fitSite` (site-fit.ts) reads nothing else.
 *
 * Related: client/site-survey.ts (how a view gathers one from its tiles), site-fit.ts (fits a
 * rectangle inside one block of it), client/building-hit.ts (`EarthBuildingHit`).
 */

import type { EarthBuildingHit } from '../client/building-hit';

/** Default and largest radius of a survey, meters. */
export const SURVEY_RADIUS = 120;
export const SURVEY_MAX_RADIUS = 500;

/** Where to survey: see `EarthView.survey`. */
export interface EarthSurveyQuery {
  latitude: number;
  longitude: number;
  /** Meters around the place (default {@link SURVEY_RADIUS}, at most {@link SURVEY_MAX_RADIUS}). */
  radius?: number;
}

/**
 * What a way is, for fitting: `street` (any road a car drives that is not one of the others),
 * `service` (alleys, driveways, parking aisles), `motorway`, `path` (footways, cycleways, steps,
 * tracks), `rail` (railways, tramways, subways above ground) or `runway` (runways, taxiways and
 * other airfield pavement).
 */
export type EarthSurveyWayKind = 'street' | 'service' | 'motorway' | 'path' | 'rail' | 'runway';

/** A mapped way in a survey: one map feature, its lines clipped to the surveyed square. */
export interface EarthSurveyWay {
  /** The map feature's id, when the map gives it one. */
  id?: string;
  kind: EarthSurveyWayKind;
  /** The map's class (`major_road`, `minor_road`, `path`, `rail`…). */
  class: string;
  /** The map's finer class (`residential`, `footway`, `tram`…), when it has one. */
  subclass?: string;
  name?: string;
  /** Route numbers, `;`-separated. */
  ref?: string;
  /** Meters across as drawn: the mapped or fitted width, else the class's, as the renderer draws it. */
  width: number;
  bridge?: boolean;
  /** Underground: it does not touch the surface between its portals. */
  tunnel?: boolean;
  /** The map's grade-separation layer, when it is not 0. */
  layer?: number;
  /** Center lines as `[longitude, latitude]` points. */
  lines: [longitude: number, latitude: number][][];
}

/** Water in a survey: an area (lake, river bank, sea), a waterway's center line, or both. */
export interface EarthSurveyWater {
  /** The map's class (`water`, `river`, `stream`, `lake`…), when it has one. */
  class?: string;
  /** Outer rings of water areas, clipped to the surveyed square; islands in them are not cut out. */
  outlines?: [longitude: number, latitude: number][][];
  /** Center lines of waterways drawn as ribbons, clipped to the surveyed square. */
  lines?: [longitude: number, latitude: number][][];
  /** Meters across a waterway as drawn, with `lines`. */
  width?: number;
}

/** A catalogued landmark in a survey, whether or not its model has loaded. */
export interface EarthSurveyLandmark {
  /** The placement's id. */
  id: string;
  title?: string;
  /** Where the model's origin stands. */
  anchor: [longitude: number, latitude: number];
  /** Its WGS84 extent `[west, south, east, north]`, when the catalog gives one. */
  bounds?: [west: number, south: number, east: number, north: number];
  /** Its model is placed on a tile the view holds now. */
  loaded: boolean;
}

/** An override already set on the view, as its rectangle. */
export interface EarthSurveyOverride {
  id: string;
  /** The rectangle's four corners, `[longitude, latitude]`. */
  ring: [longitude: number, latitude: number][];
}

/** The map around a place: see `EarthView.survey`. */
export interface EarthSurvey {
  /** The place surveyed, `[longitude, latitude]`. */
  center: [longitude: number, latitude: number];
  /** Meters: ways and water are clipped to the square of twice this side around `center`. */
  radius: number;
  /**
   * The finest map tiles over the whole square are on screen, and the landmark catalog for it has
   * loaded: what is not in the survey is not on the map. False while the view still streams the
   * place in (ask again a moment later); the parts found so far are still reported.
   */
  complete: boolean;
  /** Roads, paths, railways and runways, tunnels included (flagged), from the finest tiles held. */
  ways: EarthSurveyWay[];
  water: EarthSurveyWater[];
  /**
   * Mapped buildings within `radius` meters, from the finest tiles only (no merged footprints of a
   * coarse tile), nearest first. A building an override placed has `override` set.
   */
  buildings: EarthBuildingHit[];
  /** Catalogued landmarks whose extent comes within `radius`, loaded or still loading. */
  landmarks: EarthSurveyLandmark[];
  /** Overrides already set whose rectangle comes within the square. */
  overrides: EarthSurveyOverride[];
}
