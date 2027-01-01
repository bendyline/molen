/**
 * What an `error` event from a worker means for the work that follows it.
 *
 * A worker raises `error` for two different things: a script that never started (or a shared
 * worker that is gone), which will answer nothing, and one exception nothing in it caught, after
 * which it goes on running. Each worker client here took any `error` for the first kind and
 * refused all work from then on, so one uncaught exception in the elevation worker ended a
 * flight's terrain: the ground already built stayed, every tile after it failed at once, and
 * nothing was left loading for a host to notice.
 *
 * So a worker that has answered before is still there unless the event says it is not (`lost`,
 * set by an owner that has closed it: Earth's shared workers). Its work in flight is failed, since
 * nothing says which request the exception belonged to, and the streams ask again.
 *
 * Related: elevation-worker.ts, landcover-worker.ts and surface-worker.ts (the clients), and
 * packages/earth/src/client/shared-workers.ts (where `lost` is set).
 */

/** The parts of a worker's `error` event its clients read. */
export interface TerrainWorkerErrorEvent {
  message?: string;
  /** The worker is gone for good, whatever it answered before. */
  lost?: boolean;
}

/** Whether a worker that raised `event` will answer nothing more. */
export function terrainWorkerLost(event: TerrainWorkerErrorEvent, answered: boolean): boolean {
  return event.lost === true || !answered;
}
