import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { VehicleData } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import {
  MOLEN_CYCLE_ENTITY_IDS,
  MOLEN_RV_ENTITY_IDS,
  MOLEN_VEHICLE_ENTITY_IDS,
  MOLEN_WATERCRAFT_ENTITY_IDS,
} from '../src/index';

const root = fileURLToPath(new URL('../../../content/entities/', import.meta.url));
// Each type's own wheel nodes and rider controls: three-wheelers and boards differ from the
// four-wheel and two-wheel defaults.
const vehicles = new Map<string, VehicleData>();
for (const file of ['vehicle', 'cycle', 'transit'])
  for (const [id, type] of Object.entries(
    JSON.parse(await readFile(`${root}/types/${file}.types.json`, 'utf8')).types as Record<
      string,
      { components: { vehicle?: VehicleData } }
    >,
  ))
    if (type.components.vehicle) vehicles.set(id, type.components.vehicle);

describe('fleet model contracts', () => {
  it.each([
    ...MOLEN_VEHICLE_ENTITY_IDS,
    ...MOLEN_CYCLE_ENTITY_IDS,
    ...MOLEN_WATERCRAFT_ENTITY_IDS,
  ])('keeps %s small, finite, and bound to its animation pivots', async (id) => {
    const folder = `${root}/assets/${id.replaceAll('.', '/')}`;
    const sidecar = JSON.parse(await readFile(`${folder}/asset.json`, 'utf8'));
    // These are player-view masters. Ambient rendering selects separate instanced proxies.
    // One cap for every full-size car and truck, the authoring guide's (scripts/road/README.md);
    // motorhomes carry a furnished coach. The bus and tram are 12 m and 27 m long with 65 and 40
    // draws. Small vehicles, cycles and boats share the rest.
    const cap = (MOLEN_RV_ENTITY_IDS as readonly string[]).includes(id)
      ? 45000
      : id.includes('.transit.')
        ? 20000
        : id.includes('.vehicle.') && !/\.(auto_rickshaw|snowmobile)$/.test(id)
          ? 30000
          : 15000;
    expect(sidecar.stats.triangles).toBeLessThanOrEqual(cap);
    const bytes = await readFile(`${folder}/model.glb`);
    const gltf = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString());
    expect(gltf.images ?? []).toHaveLength(0);
    const names = new Set(gltf.nodes.map((n: { name?: string }) => n.name));
    if (!id.includes('.watercraft.')) {
      const vehicle = vehicles.get(id);
      const declared = vehicle?.visual.wheelNodes;
      // Skis, a board and a sled ride on runners: they have the wheel nodes they declare (none).
      const runners = vehicle?.spec.runners !== undefined;
      const wheels = id.endsWith('.lightrail')
        ? ['bogie-front-wheel-front-left', 'bogie-rear-wheel-rear-right']
        : runners || declared?.length === 3 || (declared?.length === 4 && vehicle?.spec.cycle)
          ? declared
          : id.includes('.cycle.')
            ? ['wheel-front', 'wheel-rear']
            : ['wheel-front-left', 'wheel-front-right', 'wheel-rear-left', 'wheel-rear-right'];
      for (const wheel of wheels) {
        expect(names.has(wheel), wheel).toBe(true);
        const pivot = gltf.nodes.find((node: { name?: string }) => node.name === wheel);
        const spin = gltf.nodes[pivot.children[0]];
        expect(spin.name, `${wheel}: renderer rotates its first child`).toBe(`${wheel}-spin`);
        const brakes = gltf.nodes.findIndex(
          (node: { name?: string }) => node.name === `${wheel}-brakes`,
        );
        if (brakes !== -1)
          expect(pivot.children, `${wheel}: caliper must not spin with the rim`).toContain(brakes);
      }
      // Every rider steering with bars has them; a board steers through its trucks.
      if (vehicle?.spec.handlebar !== undefined) expect(names.has('handlebar')).toBe(true);
      if (vehicle?.spec.cycle?.stance === 'sideways') {
        // A skateboard turns on its trucks; a snowboard is one plank with a binding per foot.
        for (const node of runners
          ? ['binding-front', 'binding-rear']
          : ['truck-front', 'truck-rear'])
          expect(names.has(node), node).toBe(true);
      } else if (id.includes('.cycle.')) {
        expect(names.has('handlebar')).toBe(true);
        if (id.includes('bicycle'))
          for (const node of ['pedal-crank', 'pedal-left', 'pedal-right'])
            expect(names.has(node), node).toBe(true);
      }
    }
    for (const accessor of gltf.accessors) {
      for (const bound of [...(accessor.min ?? []), ...(accessor.max ?? [])])
        expect(Number.isFinite(bound)).toBe(true);
    }
  });
});
