import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tower,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { buildEntrances, surfaces as entranceSurfaces } from './royal-tomb-entrance-geometry.mjs';

export const surfaces = {
  ...entranceSurfaces,
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98 },
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.95 },
};

const sandstone = ['a79274', 'b6a080', 'c4ae8a', 'ab9779'].map(rgb);
const rubble = rgb('b19d82');
const plane = rgb('bcab8b');

export function buildThebanRemains(target, s, detail) {
  const out = withFootprintCaps(target);
  if (s.entries.length) buildEntrances(out, s.entries, detail);
  for (const { ring, base, top, soil } of s.platforms)
    extrude(out, soil ? 'earth' : 'sandstone', ring, base, top, soil ? plane : sandstone[1]);
  for (const [i, w] of s.walls.entries()) {
    const f = wallFace(w.a, w.b);
    const r = w.width / 2;
    if (detail > 1 && f.length > 1.6) {
      const rows = Math.ceil(f.length / 1.4);
      for (let j = 0; j < rows; j++) {
        const a = (j * f.length) / rows;
        const b = ((j + 1) * f.length) / rows;
        const h = w.top - 0.04 - ((i + j * 7) % 4) * 0.095;
        fbox(
          out,
          'sandstone',
          f,
          a,
          b - 0.014,
          w.base,
          h,
          -r,
          r,
          sandstone[(i + j) % sandstone.length],
        );
      }
    } else
      fbox(out, 'sandstone', f, 0, f.length, w.base, w.top, -r, r, sandstone[i % sandstone.length]);
  }
  for (const d of s.stumps) {
    const sides = detail > 1 ? 10 : 6;
    tower(out, 'rubble', d.at, d.radius * 1.11, sides, d.base - 0.16, d.base + 0.12, rubble);
    tower(out, 'sandstone', d.at, d.radius, sides, d.base + 0.11, d.top, sandstone[2]);
  }
  for (const a of s.ramps) {
    const f = facade(a.from, a.axis);
    const r = a.width / 2;
    const start = f.P(0, a.y0, -r);
    const end = f.P(a.length, a.y1, -r);
    const far = f.P(a.length, a.y1, r);
    const near = f.P(0, a.y0, r);
    quad4(out, 'paving', start, near, far, end, plane);
    quad4(out, 'stone', start, end, f.P(a.length, a.base, -r), f.P(0, a.base, -r), sandstone[1]);
    quad4(out, 'stone', near, f.P(0, a.base, r), f.P(a.length, a.base, r), far, sandstone[2]);
  }
}
