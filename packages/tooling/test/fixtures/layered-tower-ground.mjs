import { expect } from 'vitest';

// The Dutch towers' near tiers separate overlapping caps by 3 cm. The walls
// must still touch grade, and only flat, downward-facing caps may go below it.
export function expectLayeredTowerGround(name, triangles, positions) {
  const underside = name === 'street' || name === 'closeup' ? Math.fround(-0.03) : 0;
  expect(Math.min(...positions.map((p) => p.min[1])), `${name} underside`).toBe(underside);
  let wallBase = Infinity;
  for (const [a, b, c] of triangles) {
    const low = Math.min(a[1], b[1], c[1]);
    if (low !== Math.max(a[1], b[1], c[1])) wallBase = Math.min(wallBase, low);
    if (low >= 0) continue;
    const normalY = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    expect(normalY, `${name} underside winding`).toBeLessThan(0);
    expect(low).toBe(underside);
  }
  expect(wallBase, `${name} wall contact`).toBe(0);
}
