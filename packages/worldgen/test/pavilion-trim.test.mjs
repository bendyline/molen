import { expect, it } from 'vitest';
import { edge, plane, trimBlock } from '../scripts/montreal-museum-pavilion-geometry.mjs';

it('faces both ends of a trim block away from it, whichever way its wall runs', () => {
  for (const [name, wall] of [
    ['a wall with its outline on the left', edge([0, 0], [10, 0], 1)],
    ['a wall with its outline on the right', edge([0, 0], [10, 0], -1)],
    ['a slanted wall', edge([0, 0], [6, 8], -1)],
    ['a front plane', plane(4, 1)],
    ['a back plane', plane(-4, -1)],
  ])
    for (const [from, to] of [
      [2, 5],
      [5, 2],
    ]) {
      const faces = [];
      const out = { addConvexPolygon: (_slot, _ref, points, n) => faces.push({ points, n }) };
      trimBlock(out, 'trim', wall, from, to, 1, 1.4, 0, 0.3, [1, 1, 1]);
      const center = wall.p((from + to) / 2, 1.2, 0.15);
      const outward = faces.map(({ points, n }) =>
        points
          .reduce((sum, p) => sum.map((v, i) => v + p[i] / points.length), [0, 0, 0])
          .reduce((sum, v, i) => sum + (v - center[i]) * n[i], 0),
      );
      expect(outward, name).toHaveLength(4);
      for (const distance of outward) expect(distance, name).toBeGreaterThan(0.1);
    }
});
