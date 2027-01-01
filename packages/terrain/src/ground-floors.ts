/**
 * Ground a road may not cut away: floors that travel with a heightfield.
 *
 * Water staging raises the bed at the edge of water whose data is its soundings, and the first
 * cells of land beside it with them (`shelveBeds` in water-stages.ts). Road grading then benches
 * the ground to profiles read from the elevation as the package holds it, soundings and all: the
 * track along the breakwater of Papeete's runway was cut back down into the lagoon's bed, and the
 * water stood on walls 15 m high either side of it. So the raised field carries how low its ground
 * may go, and road grading holds its own result up to that.
 *
 * The floors belong to one heightfield. Whatever makes another of it hands them on
 * (`keepGroundFloors`) or lets them go.
 */
import { Heightfield } from './heightfield';

const floorsOf = new WeakMap<Heightfield, Float32Array>();

/**
 * Give `heightfield` floors: the lowest each of its samples may be graded to (world Y, row after
 * row), -Infinity where nothing holds it up. None may stand above the sample itself.
 */
export function setGroundFloors(heightfield: Heightfield, floors: Float32Array): void {
  floorsOf.set(heightfield, floors);
}

/** The floors `heightfield` was given, if any. */
export function groundFloorsOf(heightfield: Heightfield): Float32Array | undefined {
  return floorsOf.get(heightfield);
}

/**
 * `graded`, made from `before`, held up to `before`'s floors and carrying them on. Samples `free`
 * answers true for go as low as they were graded: the way down to a tunnel's mouth passes under
 * the water beside it.
 */
export function keepGroundFloors(
  before: Heightfield,
  graded: Heightfield,
  free?: (x: number, z: number) => boolean,
): Heightfield {
  const floors = floorsOf.get(before);
  if (floors === undefined || graded === before) return graded;
  const { cols, rows, origin, worldSize, heightRange } = graded;
  if (floors.length !== cols * rows) return graded;
  const span = heightRange.max - heightRange.min;
  const grid = graded.copySamples();
  let held = false;
  for (let i = 0; i < grid.length; i++) {
    const floor = floors[i] as number;
    if (floor === Number.NEGATIVE_INFINITY) continue;
    const sample = (floor - heightRange.min) / span;
    if (sample <= (grid[i] as number)) continue;
    if (free) {
      const x = origin[0] + ((i % cols) * worldSize[0]) / (cols - 1),
        z = origin[1] + (Math.floor(i / cols) * worldSize[1]) / (rows - 1);
      if (free(x, z)) continue;
    }
    grid[i] = Math.min(1, sample);
    held = true;
  }
  const kept = held
    ? new Heightfield(grid, cols, rows, {
        origin,
        worldSize,
        height: heightRange,
        validated: true,
      })
    : graded;
  floorsOf.set(kept, floors);
  return kept;
}
