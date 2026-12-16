/**
 * Shadow subjects measured once per model (`Renderer.setShadowSubject`): the driven car's, the
 * flown aircraft's, and, in a playback, whatever the player rides or their own body on foot. A
 * subject is drawn into the same texels of its sun map only while its sphere stays the same, so
 * a model keeps its measure from frame to frame; it is measured again only when its riders change
 * (the figure riding it comes into view or goes, or its body is swapped for another detail).
 *
 * Related: @bendyline/molen-client's subject-shadow.ts (`measureShadowSubject`, `riders`),
 * vehicles.ts, aircraft.ts, earth-view.ts (the playback's subject).
 */

import { measureShadowSubject, type ShadowSubject } from '@bendyline/molen-client';
import type * as THREE from 'three';

/** Whether two rider lists name the same roots, in the same order. */
function sameRiders(
  a: readonly THREE.Object3D[] | undefined,
  b: readonly THREE.Object3D[] | undefined,
): boolean {
  const left = a ?? [];
  const right = b ?? [];
  return left.length === right.length && left.every((rider, index) => rider === right[index]);
}

/** One measured subject per key (a model's visual, a body's root), kept while the key lives. */
export class ShadowSubjects<K extends object> {
  private readonly measured = new WeakMap<K, ShadowSubject>();

  /**
   * `object`'s subject with `riders` aboard: as measured before for `key` with the same riders,
   * else measured now (place the riders on it first).
   */
  get(key: K, object: THREE.Object3D, riders?: readonly THREE.Object3D[]): ShadowSubject {
    const kept = this.measured.get(key);
    if (kept !== undefined && kept.object === object && sameRiders(kept.riders, riders))
      return kept;
    const subject = measureShadowSubject(object, riders);
    this.measured.set(key, subject);
    return subject;
  }
}
