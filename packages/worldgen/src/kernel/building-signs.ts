/**
 * Signs a building carries beyond its storefronts' bays (`BuildingSignage`): a large one high on
 * a side wall, and one on posts on its flat roof over the frontage, each naming the building's
 * first storefront.
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import { distancePointToSegment, pointInRing, ringSignedArea } from './geometry2d';
import type { SignPlacement } from './sign-mesh';
import type { BuildingRequest, StorefrontSign, Vec2 } from './types';

/** A side wall shorter than this carries no sign, meters. */
const WALL_MIN = 5;
/** A wall sign keeps this far under the wall's top and starts this far over the ground floor. */
const WALL_HEADROOM = 0.6;
const WALL_FOOT = 0.4;
/** A roof sign stands this far in from its wall, and clears a parapet by this much. */
const ROOF_SETBACK = 1.4;
const ROOF_CLEAR = 0.35;

/** What the building knows of itself that these signs need. */
export interface BuildingSignContext {
  base: number;
  topAt: (p: Vec2) => number;
  groundFloorHeight: number;
  /** Present when the roof can carry a sign: the height of its parapet. */
  roof?: { parapet: number };
}

/** The first storefront's sign, by rank then identity, without its projecting board. */
function firstSign(
  request: BuildingRequest,
): { identity: string; sign: StorefrontSign } | undefined {
  const named = (request.storefronts ?? [])
    .filter((storefront) => storefront.sign !== undefined)
    .sort(
      (a, b) =>
        (a.rank ?? 0) - (b.rank ?? 0) ||
        (a.identity < b.identity ? -1 : a.identity > b.identity ? 1 : 0),
    );
  const first = named[0];
  if (first?.sign === undefined) return undefined;
  const { blade: _blade, ...sign } = first.sign;
  return { identity: first.identity, sign };
}

/** Signs on a building's side wall and roof (see the module comment). */
export function buildingSigns(
  request: BuildingRequest,
  outline: readonly Vec2[],
  storefronts: readonly SignPlacement[],
  wallEdges: ReadonlySet<number> | undefined,
  context: BuildingSignContext,
): SignPlacement[] {
  const first = firstSign(request);
  if (first === undefined) return [];
  const out: SignPlacement[] = [];
  const winding = ringSignedArea(outline) >= 0 ? 1 : -1;
  const edgeFrame = (edge: number) => {
    const a = outline[edge] as Vec2,
      b = outline[(edge + 1) % outline.length] as Vec2;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / length,
      dz = (b[1] - a[1]) / length;
    return {
      a,
      b,
      length,
      nx: dz * winding,
      nz: -dx * winding,
      mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as Vec2,
    };
  };
  const wall = wallEdges !== undefined ? Math.min(...wallEdges) : undefined;
  if (wall !== undefined && Number.isFinite(wall)) {
    const { length, nx, nz, mid } = edgeFrame(wall);
    const top = context.topAt(mid) - WALL_HEADROOM;
    const low = context.base + Math.max(context.groundFloorHeight, 3) + WALL_FOOT;
    const width = Math.min(length * 0.82, 16);
    const height = Math.min((top - low) * 0.8, width * 0.32, 5);
    if (length >= WALL_MIN && height >= 1.4)
      out.push({
        identity: `${first.identity}:wall`,
        sign: first.sign,
        x: mid[0],
        y: top - height / 2,
        z: mid[1],
        // The yaw whose +Z is the wall's outward normal.
        yaw: dmath.atan2(nx, nz),
        maxWidth: width,
        height,
      });
  }
  if (context.roof !== undefined) {
    // Over the first storefront's frontage: the outline edge its sign stands on.
    const front =
      storefronts.find((placement) => placement.identity === first.identity) ??
      storefronts.find((placement) => placement.mount === undefined && placement.minor !== true);
    if (front !== undefined) {
      let edge = -1,
        nearest = Infinity;
      for (let i = 0; i < outline.length; i++) {
        const distance = distancePointToSegment(
          [front.x, front.z],
          outline[i] as Vec2,
          outline[(i + 1) % outline.length] as Vec2,
        );
        if (distance < nearest) {
          nearest = distance;
          edge = i;
        }
      }
      if (edge >= 0) {
        const { length, nx, nz, mid } = edgeFrame(edge);
        const at: Vec2 = [mid[0] - nx * ROOF_SETBACK, mid[1] - nz * ROOF_SETBACK];
        const width = Math.min(length * 0.78, 18);
        const height = Math.min(3.2, Math.max(1.2, width * 0.16));
        if (length >= WALL_MIN && pointInRing(at, outline))
          out.push({
            identity: `${first.identity}:roof`,
            sign: first.sign,
            x: at[0],
            y: context.topAt(at),
            z: at[1],
            yaw: dmath.atan2(nx, nz),
            maxWidth: width,
            height,
            mount: 'roof',
            posts: context.roof.parapet + ROOF_CLEAR,
          });
      }
    }
  }
  return out;
}
