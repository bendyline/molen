// @bendyline/molen-stage/client — plays a compiled set piece (molen/set-piece@1) on a canvas of
// its own: the scene's data world on the page's thread (no Worker, no scripts, no SES), the set's
// models from the host's content packs, the director's cut, and events and screen anchors for the
// host's own words. See docs-src/guide/set-pieces.md.

export type { SetModel, SetPieceContent, SetPieceTypes } from './client/models';
export type {
  MountSetPieceOptions,
  SetPieceAnchor,
  SetPieceEvents,
  SetPieceOutcome,
  SetPiecePlayback,
  SetPiecePlayer,
} from './client/player';
export { mountSetPiece, SET_PIECE_FEATURES } from './client/player';
