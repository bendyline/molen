import * as THREE from 'three';

/** `a` and `b` the same number, telling 0 from -0 (compose keeps the sign) and NaN never equal. */
function same(a: number, b: number): boolean {
  return a === b && (a !== 0 || 1 / a === 1 / b);
}

/**
 * Let every node under `root` recompose its local matrix only when its position, rotation, scale
 * or pivot has changed since it last did. Three recomposes every node whose `matrixAutoUpdate` is
 * set on every frame, and that marks its world matrix and all below it to be recomputed: a parked
 * airliner's few hundred parts were recomposed and multiplied out every frame, at every airport in
 * reach, though none of them moved. Now a still part costs a comparison, and nothing below it is
 * recomputed unless something above it moved. A part that moves (a control surface, a rotor, a
 * strut, a bone) is recomposed as before, the frame it moves.
 *
 * Only `updateMatrix` changes: what writes a node's `matrix` itself turns `matrixAutoUpdate` off
 * and marks `matrixWorldNeedsUpdate`, as three asks, and is unaffected. Nodes added under `root`
 * later behave as three's own. A node with an `updateMatrix` of its own is left alone.
 */
export function composeOnlyWhenMoved(root: THREE.Object3D): void {
  root.traverse((node) => {
    if (Object.hasOwn(node, 'updateMatrix')) return;
    // Position, quaternion, scale and pivot as last composed; NaN until the first compose.
    const last = new Float64Array(14).fill(Number.NaN);
    node.updateMatrix = function updateMatrixWhenMoved(this: THREE.Object3D): void {
      const p = this.position,
        q = this.quaternion,
        s = this.scale,
        pivot = this.pivot;
      const hasPivot = pivot !== null && pivot !== undefined;
      if (
        same(last[0] as number, p.x) &&
        same(last[1] as number, p.y) &&
        same(last[2] as number, p.z) &&
        same(last[3] as number, q.x) &&
        same(last[4] as number, q.y) &&
        same(last[5] as number, q.z) &&
        same(last[6] as number, q.w) &&
        same(last[7] as number, s.x) &&
        same(last[8] as number, s.y) &&
        same(last[9] as number, s.z) &&
        last[10] === (hasPivot ? 1 : 0) &&
        (!hasPivot ||
          (same(last[11] as number, pivot.x) &&
            same(last[12] as number, pivot.y) &&
            same(last[13] as number, pivot.z)))
      )
        return;
      last[0] = p.x;
      last[1] = p.y;
      last[2] = p.z;
      last[3] = q.x;
      last[4] = q.y;
      last[5] = q.z;
      last[6] = q.w;
      last[7] = s.x;
      last[8] = s.y;
      last[9] = s.z;
      last[10] = hasPivot ? 1 : 0;
      last[11] = hasPivot ? pivot.x : 0;
      last[12] = hasPivot ? pivot.y : 0;
      last[13] = hasPivot ? pivot.z : 0;
      THREE.Object3D.prototype.updateMatrix.call(this);
    };
  });
}
