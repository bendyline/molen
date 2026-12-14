/**
 * Street lamps a tile places as models: mapped `street_lamp` points (`builtin:street_lamp` and its
 * post-top `builtin:street_lamp.post`) and a host's override props. Where the map has its own
 * lamps the surface leaves its inferred ones out (`details.preferMappedProps`), so these must
 * light as those do: each placement's lit parts (`PreparedModel.lamps`, from a box landmark's
 * `light`) become the surface's lamp records (`TerrainStreetLight`), drawn by the same code as a
 * lit head over the lens, a pool on the ground and a glow, and handed to the Earth view's lamp
 * field through `WorldgenSemanticRenderers.visitStreetLights`.
 */
import {
  appendTerrainStreetLights,
  createTerrainLampGlow,
  type TerrainPyramidTileLayerContext,
  type TerrainStreetLight,
} from '@bendyline/molen-terrain/client';
import {
  type LandmarkLamp,
  PLACEMENT_STRIDE,
  type PlacementSet,
} from '@bendyline/molen-worldgen/kernel';
import * as THREE from 'three';

/** A downward lens's lit head: this thick, this far below the lens, and this much wider. */
const DOWN_HEAD_DEPTH = 0.1;
const DOWN_HEAD_DROP = 0.03;
const DOWN_HEAD_MARGIN = 0.03;
/** A lantern's lit head stands just proud of its glass all round (its cap hides the top). */
const AROUND_HEAD_MARGIN = 0.04;
/** A lamp's pool sits at least this high over the heightfield, as the surface's own do. */
const MIN_GROUND_LIFT = 0.5;
const GROUND_LIFT_ABOVE_BASE = 0.06;

/**
 * Each placement's lamps in the set's frame (x, z tile-local meters, y absolute). `groundAt` is
 * the heightfield's height under a tile-local point: a pool is draped over it, raised to the
 * model's own footing where that stands higher (a sidewalk, a deck).
 */
export function placedPropLamps(
  set: PlacementSet,
  lamps: readonly LandmarkLamp[],
  groundAt?: (x: number, z: number) => number | undefined,
): TerrainStreetLight[] {
  const out: TerrainStreetLight[] = [];
  if (lamps.length === 0) return out;
  for (let i = 0; i < set.count; i++) {
    const o = i * PLACEMENT_STRIDE;
    const x = set.data[o] as number,
      y = set.data[o + 1] as number,
      z = set.data[o + 2] as number,
      yaw = set.data[o + 3] as number;
    const sx = Math.abs(set.data[o + 4] as number),
      sy = Math.abs(set.data[o + 5] as number),
      sz = Math.abs(set.data[o + 6] as number);
    if (![x, y, z, yaw, sx, sy, sz].every(Number.isFinite)) continue;
    const cos = Math.cos(yaw),
      sin = Math.sin(yaw);
    const ground = groundAt?.(x, z);
    const groundLift =
      ground !== undefined && Number.isFinite(ground)
        ? Math.max(MIN_GROUND_LIFT, y - ground + GROUND_LIFT_ABOVE_BASE)
        : MIN_GROUND_LIFT;
    for (const lamp of lamps) {
      // The placement turns the model about +Y as three.js does (`createInstancedPlacements`).
      const cx = lamp.center[0] * sx,
        cz = lamp.center[2] * sz;
      // A part turned inside the model takes the model's scale along its own axes.
      const pc = Math.abs(Math.cos(lamp.yaw)),
        ps = Math.abs(Math.sin(lamp.yaw));
      const across = lamp.size[0] * Math.hypot(sx * pc, sz * ps),
        along = lamp.size[2] * Math.hypot(sx * ps, sz * pc),
        tall = lamp.size[1] * sy;
      const around = lamp.aim === 'around';
      const ly = around
        ? y + lamp.center[1] * sy
        : y + lamp.center[1] * sy - tall / 2 - DOWN_HEAD_DROP;
      const margin = around ? AROUND_HEAD_MARGIN : DOWN_HEAD_MARGIN;
      out.push({
        x: x + cx * cos + cz * sin,
        y: ly,
        z: z - cx * sin + cz * cos,
        yaw: yaw + lamp.yaw,
        groundLift,
        ...(around ? { post: true } : {}),
        head: [
          across + margin,
          around ? tall + AROUND_HEAD_MARGIN / 2 : DOWN_HEAD_DEPTH,
          along + margin,
        ],
      });
    }
  }
  return out;
}

/**
 * A tile's placed lamps as one object (`worldgen:lamps`), in the frame of the tile's props: lit
 * heads and pools (`appendTerrainStreetLights`, dark until `updateTerrainStreetLights` gives them
 * a night factor) and, with the host's night glow material, a glow each.
 */
export function createPropLampObject(
  lights: readonly TerrainStreetLight[],
  context: TerrainPyramidTileLayerContext,
  name: string,
): THREE.Group {
  const group = new THREE.Group();
  group.name = name;
  group.userData.walkIgnore = true;
  appendTerrainStreetLights(group, lights, context);
  return group;
}

/**
 * Add, swap or take away a lamp object's glow (`surface:night-glow`) for the host's night glow
 * material, as the surface renderer does its tiles'. Its geometry is the object's own.
 */
export function setPropLampGlow(
  object: THREE.Object3D,
  material: THREE.Material | undefined,
): void {
  const lights = object.userData.streetLights as readonly TerrainStreetLight[] | undefined;
  const existing = object.children.find((child) => child.name === 'surface:night-glow') as
    | THREE.Mesh
    | undefined;
  if (material === undefined || lights === undefined || lights.length === 0) {
    if (existing === undefined) return;
    object.remove(existing);
    existing.geometry.dispose();
    return;
  }
  if (existing !== undefined) {
    existing.material = material;
    return;
  }
  const glow = createTerrainLampGlow(lights, material);
  glow.userData.walkIgnore = true;
  object.add(glow);
}
