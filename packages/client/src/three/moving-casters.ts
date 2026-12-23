// Sun shadows of things that move: traffic, trains, people, aircraft, animals.
//
// Two of the sun's maps stand between drawings: the far one, drawn about once a second
// (far-shadow.ts), and the focused one while its texels are coarse, up to a quarter of a second
// (`shadowHoldMs`). A car at 50 km/h drawn into one of them is 3 to 14 m past its own shadow by the
// time the map is drawn again, and people left theirs behind them on the pavement. So what moves is
// drawn into the maps that are drawn every frame, which are those fine enough to show it.
//
// `MOVING_CASTERS` keeps a whole group out of the far map, whatever it holds. `castMoving` is for a
// mesh of many movers, and keeps it out of any map that stands. A vehicle's own model needs only the
// first: it stands near the camera, or is parked.

import type * as THREE from 'three';
import { shadowHoldMs } from './shadow-focus';

/**
 * `userData` key, `true` on a direct child of the root the sun's far shadow map is drawn from
 * (`Renderer.setFarShadowCasters`) when what is in it moves: the far map leaves it out.
 */
export const MOVING_CASTERS = 'molenMovingCasters';

/**
 * Have `mesh`, an instanced batch of things that move, cast into the sun's maps that are drawn
 * every frame, and not into one that stands while they move on. Takes the mesh's shadow callbacks.
 */
export function castMoving(mesh: THREE.Mesh): void {
  let start = 0,
    count = Number.POSITIVE_INFINITY;
  mesh.castShadow = true;
  mesh.onBeforeShadow = (renderer, _object, _camera, shadowCamera, geometry): void => {
    ({ start, count } = geometry.drawRange);
    const lens = shadowCamera as THREE.OrthographicCamera;
    // Three's shadow pass has the map it draws set as the target.
    const width = renderer.getRenderTarget()?.width;
    if (width === undefined || lens.isOrthographicCamera !== true) return;
    if (shadowHoldMs((lens.right - lens.left) / width) > 0) geometry.setDrawRange(0, 0);
  };
  mesh.onAfterShadow = (_renderer, _object, _camera, _shadowCamera, geometry): void => {
    geometry.setDrawRange(start, count);
  };
}
