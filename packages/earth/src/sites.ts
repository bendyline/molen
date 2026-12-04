// @bendyline/molen-earth/sites — fitting a map override's site inside one block of the mapped
// city, from a survey of the map around it. Pure: no three.js, no Earth view, no kernel runtime,
// so it runs in a page before any 3D loads, in a worker and in Node. An Earth view gathers the
// survey (`view.survey`) and offers both steps at once (`view.fitSite`); the same functions are
// re-exported from `@bendyline/molen-earth/client`.

export type {
  EarthBuildingDoor,
  EarthBuildingHit,
  EarthBuildingInterior,
} from './client/building-hit';
export {
  fitSite,
  SITE_FIT_SETBACKS,
  type SiteFit,
  type SiteFitAbsorbed,
  type SiteFitArea,
  type SiteFitBlocker,
  type SiteFitBlockerKind,
  type SiteFitRelief,
  type SiteFitRequest,
  type SiteFitSeed,
  type SiteFitSetback,
  type SiteFitSize,
} from './sites/site-fit';
export {
  type EarthSurvey,
  type EarthSurveyLandmark,
  type EarthSurveyOverride,
  type EarthSurveyQuery,
  type EarthSurveyWater,
  type EarthSurveyWay,
  type EarthSurveyWayKind,
  SURVEY_MAX_RADIUS,
  SURVEY_RADIUS,
} from './sites/survey';
