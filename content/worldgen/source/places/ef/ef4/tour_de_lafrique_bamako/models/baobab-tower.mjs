/** The monument’s baobab base, banded shaft, perforated vessel and continent crown. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  sand: { graph: 'concrete_plain', slot: 'wall', roughness: 0.91, metallic: 0 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  band: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.56, metallic: 0.17 },
};
const stone = [0.68, 0.56, 0.402];
const pale = [0.79, 0.672, 0.49];
const plinth = [0.53, 0.43, 0.32];
const terracotta = [0.56, 0.34, 0.216];
const gold = [0.69, 0.495, 0.237];
const tau = 2 * Math.PI;
const point = (radius, y, a) => [radius * Math.sin(a), y, radius * Math.cos(a)];

function face(out, slot, quadPoints, color) {
  quad(out, slot, quadPoints, normalFor(...quadPoints.slice(0, 3)), color);
}
function profile(out, slot, rings, segments, color) {
  for (let i = 0; i < rings.length - 1; i++) {
    const [r0, y0] = rings[i];
    const [r1, y1] = rings[i + 1];
    for (let j = 0; j < segments; j++) {
      const a = (j * tau) / segments;
      const b = ((j + 1) * tau) / segments;
      face(
        out,
        slot,
        [point(r0, y0, a), point(r0, y0, b), point(r1, y1, b), point(r1, y1, a)],
        color,
      );
    }
  }
}
/** The low cone that closes a round profile at its top, up to the mast. */
function cap(out, slot, [radius, low], high, segments, color) {
  for (let j = 0; j < segments; j++) {
    const corners = [
      point(radius, low, (j * tau) / segments),
      point(radius, low, ((j + 1) * tau) / segments),
      [0, high, 0],
    ];
    out.addTriangle(
      slot,
      'palette:#ffffff',
      corners,
      normalFor(...corners),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
  }
}
function ceiling(out, slot, [radius, y], segments, color) {
  const rim = Array.from({ length: segments }, (_, j) => point(radius, y, (-j * tau) / segments));
  out.addConvexPolygon(slot, 'palette:#ffffff', rim, [0, -1, 0], ([x, , z]) => [x, z], color);
}
function foldedButtress(out, angle) {
  const p = (r, y, shift = 0) => point(r, y, angle + shift);
  const tip = p(5.2, 8.1);
  const foot = p(9.4, 0.62);
  const sideA = p(7.32, 0.72, -0.21);
  const sideB = p(7.32, 0.72, 0.21);
  const wall = p(5.1, 5.8);
  face(out, 'sand', [sideA, foot, tip, wall], pale);
  face(out, 'sand', [foot, sideB, wall, tip], stone);
}
function crown(out, n) {
  profile(
    out,
    'sand',
    [
      [2.35, 32],
      [3.54, 33.6],
      [4.28, 34.75],
    ],
    n,
    terracotta,
  );
  profile(
    out,
    'sand',
    [
      [4.28, 37.52],
      [3.86, 38.62],
      [2.91, 39.73],
      [1.92, 40.09],
    ],
    n,
    terracotta,
  );
  cap(out, 'sand', [1.92, 40.09], 40.24, n, terracotta);
  // The vessel is open all round between its posts: its floor, its ceiling and the posts' own backs.
  cap(out, 'sand', [4.27, 34.72], 34.72, n, pale);
  ceiling(out, 'sand', [4.4, 37.54], n, pale);
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    const b = a + 0.29;
    const corner = (angle, inner, high) =>
      point((high ? 4.52 : 4.28) - (inner ? 0.14 : 0), high ? 37.54 : 34.75, angle);
    const post = [
      [a, b, false, false],
      [b, b, false, true],
      [b, a, true, true],
      [a, a, true, false],
    ];
    for (const [from, to, fromInner, toInner] of post)
      face(
        out,
        'sand',
        [
          corner(from, fromInner, false),
          corner(to, toInner, false),
          corner(to, toInner, true),
          corner(from, fromInner, true),
        ],
        pale,
      );
  }
  profile(
    out,
    'band',
    [
      [4.5, 37.51],
      [4.5, 37.74],
      [4.12, 37.82],
    ],
    n,
    gold,
  );
  tube(out, 'band', [0, 39.98, 0], [0, 41.2, 0], 0.19, gold, 6);

  const continent = [
    [-1.55, 44.37, 0],
    [0.43, 45.87, 0],
    [1.81, 45.56, 0],
    [2.08, 44.32, 0],
    [3.04, 43.35, 0],
    [1.91, 43.02, 0],
    [1.04, 41.63, 0],
    [0.27, 40.95, 0],
    [-0.53, 41.68, 0],
    [-0.84, 43.08, 0],
    [-2.07, 43.19, 0],
    [-2.28, 43.93, 0],
  ];
  tubePath(out, 'band', continent, 0.13, gold, 4, true);
}
function monument(out, tier) {
  const segments = tier === 'master' ? 32 : tier === 'district' ? 24 : 12;
  profile(
    out,
    'foundation',
    [
      [9.85, 0],
      [9.85, 0.3],
      [9.48, 0.3],
      [9.48, 0.62],
      [7.97, 0.62],
    ],
    segments,
    plinth,
  );
  profile(
    out,
    'sand',
    [
      [7.72, 0.56],
      [7.18, 2.4],
      [5.58, 5.2],
      [4.23, 11.5],
      [3.82, 19.8],
      [3.47, 27.5],
      [2.45, 32.45],
    ],
    segments,
    stone,
  );
  for (let i = 0; i < 6; i++) foldedButtress(out, (i * tau) / 6);
  for (const center of [12.9, 17.7, 22.8, 27.1]) {
    const r = 4.23 - (center - 11.5) * 0.044;
    profile(
      out,
      'band',
      [
        [r + 0.1, center - 0.41],
        [r + 0.26, center - 0.15],
        [r + 0.18, center + 0.22],
      ],
      segments,
      terracotta,
    );
  }
  if (tier !== 'skyline') {
    const paths = Array.from({ length: tier === 'master' ? 39 : 21 }, (_, i) => {
      const run = i / (tier === 'master' ? 38 : 20);
      return point(4.32 - 0.84 * run, 11.6 + 16 * run, run * tau * 1.15);
    });
    tubePath(out, 'band', paths, 0.15, gold, 4);
  }
  crown(out, segments);
}
export const buildMaster = outward((out) => monument(out, 'master'), { ground: ['sand'] });
export const buildDistrict = outward((out) => monument(out, 'district'), { ground: ['sand'] });
export const buildSkyline = outward((out) => monument(out, 'skyline'), { ground: ['sand'], maxTriangles: 1000 });
