// @bendyline/molen-stage/earth — plays a compiled set piece (molen/set-piece@1) on location in
// molen-earth's live view: the real place as the set, the view's actors as the cast, the
// director's cut through `view.stage.direct`, and events and screen anchors for the host's own
// words. Imports nothing from molen-earth (its view is typed by the part used). See
// docs-src/guide/set-pieces.md, "On location".

export type { SetPieceOutcome, SetPiecePlayback } from './beat-clock';
export type {
  LocationAnchor,
  LocationPoint,
  LocationRole,
  LocationView,
  SetPieceOnLocation,
  SetPieceOnLocationEvents,
  SetPieceOnLocationOptions,
} from './earth/location';
export { stageSetPieceOnLocation } from './earth/location';
