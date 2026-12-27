/** The long single-sheet spans omit their railings, parapets, paint and slab at skyline scale. */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { buildCausewaySection } from './causeway-model.mjs';

// Across a typical oblique view, estimate four parts pavement to one part exposed
// pale concrete, using the master slab tint. The separate piles keep their own tint.
const slab = [0.59, 0.565, 0.511];
export const distantDeck = (id) =>
  outward(
    (out) =>
      buildCausewaySection(
        {
          ...out,
          addTriangle(slot, ref, points, normal, uv, tint) {
            const color = slot === 'pavement' ? tint.map((v, i) => (4 * v + slab[i]) / 5) : tint;
            out.addTriangle(slot, ref, points, normal, uv, color);
          },
        },
        'skyline',
        id,
      ),
    { grade: -2, maxTriangles: 1000 },
  );
