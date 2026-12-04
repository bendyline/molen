/** The head-up display a fighter's builder declares in `visual.hud` (see AircraftHudSpec in the
 * schema): its combiner's outline in model coordinates, the symbology profile and the total field
 * of view. The client draws the collimated symbology (packages/client/src/aircraft-hud.ts); the
 * model keeps only the physical glass, frame and projector.
 *
 * `object` is the node the outline's points are local to (a HUD group, or a detail kit's root),
 * evaluated with its final transform, so call this once the cockpit is assembled. The outline
 * must be convex and planar, in order round the glass.
 */
import { T } from './mesh-kit.mjs';

const round = (v) => Math.round(v * 1e4) / 1e4;

export function hudSpec(object, outline, options) {
  object.updateWorldMatrix(true, false);
  return {
    combiner: outline.map((p) =>
      new T.Vector3(...p).applyMatrix4(object.matrixWorld).toArray().map(round),
    ),
    ...options,
  };
}
