// @bendyline/molen-stage — authoring documents a language model can write: a film
// (molen/film@1) and a game (molen/game@1), each compiled into an ordinary data-only
// molen/scene@3 (no scripts), plus a lint for each and short primers that teach them.

export type {
  BeatActs,
  BeatClock,
  BeatClockEvents,
  BeatClockOptions,
  SetPieceOutcome,
  SetPiecePlayback,
} from './beat-clock';
export { createBeatClock } from './beat-clock';
export type { CheckDocumentResult, DocumentKind } from './check';
export { checkDocument, DOCUMENT_FORMATS, documentKind } from './check';
export type { FigurePreset, FigurePresetInfo, Look } from './common';
export { FIGURE_PRESETS, LOOKS, TICK_RATE } from './common';
export type { DirectOptions, SetPieceCameraPose, SetPieceShot } from './director';
export { directSetPiece, sameSide, shotPose } from './director';
export type {
  BeatAction,
  CompileFilmResult,
  FilmBeat,
  FilmCaption,
  FilmCastMember,
  FilmDoc,
  FilmInfo,
  FilmProp,
  FilmShot,
  Ground,
  PropShape,
  ShotKind,
} from './film';
export { compileFilm, filmSchema, lintFilm, PROP_SHAPES } from './film';
export type { FramedPose, FrameOptions, SubjectBounds, V3, XZ } from './framing';
export {
  acrossTheLine,
  azimuthOf,
  degreesOff,
  FILM_ASPECT,
  FILM_FOV,
  frameBounds,
} from './framing';
export type { CompileGameResult, GameDoc, GameInfo, GameLayout, GamePiece, Role } from './game';
export { compileGame, gameSchema, lintGame } from './game';
export type { GestureFrame, GestureHands, GestureOptions } from './gestures';
export { gestureFrame, restingHands } from './gestures';
export type { Amount3, Archetype, LayoutPiece, LayoutSize, LayoutSpec } from './layout';
export { generateLayout, SIZE_LIMITS } from './layout';
export { filmPrimer, gamePrimer, scenePrimer } from './primers.generated';
export type {
  CompileSetPieceResult,
  PlannedAct,
  PlannedBeat,
  PlannedBoard,
  PlannedCast,
  PlannedModel,
  PlannedProp,
  SetPieceAction,
  SetPieceActionKind,
  SetPieceBeat,
  SetPieceBoard,
  SetPieceBuildingProp,
  SetPieceCastMember,
  SetPieceDoc,
  SetPieceFacing,
  SetPieceGesture,
  SetPieceGround,
  SetPieceInfo,
  SetPieceLine,
  SetPieceModelProp,
  SetPieceMood,
  SetPiecePause,
  SetPiecePlace,
  SetPiecePlan,
  SetPieceProp,
  SetPieceShapeProp,
  SetPieceShotKind,
  SetPieceShotPin,
} from './set-piece';
export {
  compileSetPiece,
  GESTURE_SECONDS,
  readingSeconds,
  SET_PIECE_GESTURES,
  SET_PIECE_MOODS,
  SET_PIECE_SHOT_KINDS,
  SET_PIECE_TICK_RATE,
  setPieceSchema,
  setPieceSeconds,
} from './set-piece';
export { lintSetPiece } from './set-piece-lint';
