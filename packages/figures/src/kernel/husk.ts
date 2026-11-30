/**
 * Husks: the top of a figure as one rigid mesh, for a person who is only ever seen from the chest
 * up (someone in a car seat, behind its glass). The distant-tier body in its rest pose, cut off at
 * the hip and moved so its origin is the eye: the point a vehicle seat names. A husk has no
 * skeleton and is never posed, so a host can draw many of one look as instances.
 */

import { boundsOf, type FigureBounds, generateFigureBody } from './body';
import { deriveRig, type FigureRig, socketBindPosition } from './rig';
import type { FigureMeshGroup, SkinnedMeshBuffers } from './skinned-mesh-builder';
import type { ResolvedFigureDescriptor } from './types';

export interface FigureHuskOptions {
  /** The body it is cut from: 2 (default, the rigid distant body) or 1 for a rounder head. */
  tier?: 1 | 2;
  /**
   * Height of the seat's eye point above its cushion, meters (default 0.7). A figure shorter
   * than that from hip to eye sits lower by the difference, so a child's head is below an
   * adult's in the same seat and nobody is lifted off the cushion.
   */
  sittingEye?: number;
}

export interface FigureHusk {
  /** Rigid buffers (no joints or weights), positions relative to the seat's eye point. */
  buffers: SkinnedMeshBuffers;
  bounds: FigureBounds;
  /** How far below the seat's eye point the figure's own eye sits, meters (0 for most adults). */
  drop: number;
}

/**
 * The husk of a resolved descriptor: every triangle of its body wholly above the hip. Pass the
 * rig when already derived; it must come from the same descriptor. Deterministic, like the body.
 */
export function figureHusk(
  descriptor: ResolvedFigureDescriptor,
  options: FigureHuskOptions = {},
  rig: FigureRig = deriveRig(descriptor),
): FigureHusk {
  const tier = options.tier ?? 2;
  const body = generateFigureBody(descriptor, tier, rig).buffers;
  const eye = socketBindPosition(rig, 'eye') ?? [0, rig.eyeHeight, 0];
  const cut = rig.hipHeight;
  const drop = Math.max(0, (options.sittingEye ?? 0.7) - (eye[1] - cut));

  // Vertices above the cut, renumbered in their original order.
  const remap = new Int32Array(body.vertexCount).fill(-1);
  const kept: number[] = [];
  const groups: FigureMeshGroup[] = [];
  for (const group of body.groups) {
    const start = kept.length;
    for (let i = group.start; i + 2 < group.start + group.count; i += 3) {
      const a = body.indices[i] as number;
      const b = body.indices[i + 1] as number;
      const c = body.indices[i + 2] as number;
      if (
        (body.positions[a * 3 + 1] as number) < cut ||
        (body.positions[b * 3 + 1] as number) < cut ||
        (body.positions[c * 3 + 1] as number) < cut
      )
        continue;
      kept.push(a, b, c);
    }
    if (kept.length > start)
      groups.push({ start, count: kept.length - start, region: group.region });
  }
  let vertexCount = 0;
  for (const index of kept) if (remap[index] === -1) remap[index] = vertexCount++;

  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const colors = new Uint8Array(vertexCount * 3);
  for (let v = 0; v < body.vertexCount; v++) {
    const to = remap[v] as number;
    if (to < 0) continue;
    positions[to * 3] = (body.positions[v * 3] as number) - eye[0];
    positions[to * 3 + 1] = (body.positions[v * 3 + 1] as number) - eye[1] - drop;
    positions[to * 3 + 2] = (body.positions[v * 3 + 2] as number) - eye[2];
    for (let k = 0; k < 3; k++) {
      normals[to * 3 + k] = body.normals[v * 3 + k] as number;
      colors[to * 3 + k] = body.colors[v * 3 + k] as number;
    }
  }
  const indices = new Uint16Array(kept.length);
  for (let i = 0; i < kept.length; i++) indices[i] = remap[kept[i] as number] as number;

  const buffers: SkinnedMeshBuffers = {
    positions,
    normals,
    colors,
    indices,
    groups,
    vertexCount,
    triangleCount: kept.length / 3,
    bytes: positions.byteLength + normals.byteLength + colors.byteLength + indices.byteLength,
    tier,
  };
  return { buffers, bounds: boundsOf(positions), drop };
}
