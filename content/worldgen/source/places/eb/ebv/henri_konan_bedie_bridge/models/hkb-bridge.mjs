/** Two thirty-span concrete decks, shared crossheads and paired lagoon piers. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.86, metallic: 0 },
  road: { localRef: 'palette:#eeeeee', slot: 'roof', roughness: 0.92, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.56, metallic: 0.16 },
  paint: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.81, metallic: 0 },
};
const concrete = [0.628, 0.612, 0.552],
  shade = [0.421, 0.435, 0.414],
  road = [0.239, 0.254, 0.242],
  steel = [0.45, 0.488, 0.48],
  paint = [0.9, 0.897, 0.82];
const tint = (rgb, m) => rgb.map((x) => x * m);
const face = (out, slot, p, c) => quad(out, slot, p, normalFor(...p.slice(0, 3)), c);
const center = (z) => 0.000012 * (z * z) - 2.0;
const level = (z) => {
  const t = Math.min(1, Math.abs(z) / 750);
  return 9.3 - 1.9 * t * t;
};
const p = (x, z, lift = 0) => [x + center(z), level(z) + lift, z];

function crossSection(x0, x1, z) {
  const lip = 0.61;
  return [
    p(x0, z, 0),
    p(x1, z, 0),
    p(x1 - lip, z, -0.74),
    p(x1 - 2 * lip, z, -2.78),
    p(x0 + 2 * lip, z, -2.78),
    p(x0 + lip, z, -0.74),
  ];
}

function slab(out, tier) {
  const stride = tier === 'skyline' ? 5 : 1;
  for (let i = 0; i < 30; i += stride) {
    const z = -750 + i * 50,
      end = z + stride * 50;
    for (const [a, b] of [
      [-14, -0.25],
      [0.25, 14],
    ]) {
      const p1 = crossSection(a, b, z),
        p2 = crossSection(a, b, end);
      for (let k = 0; k < p1.length; k++) {
        const j = (k + 1) % p1.length;
        face(
          out,
          k === 0 ? 'road' : 'concrete',
          [p2[k], p2[j], p1[j], p1[k]],
          k === 0 ? road : tint(concrete, 0.9 + (i % 5) * 0.025),
        );
      }
      if (tier !== 'master') continue;
      for (const z1 of [z + 0.37, end - 0.25]) {
        const x0 = a + 0.9,
          x1 = b - 0.9;
        face(
          out,
          'metal',
          [p(x0, z1, 0.003), p(x1, z1, 0.003), p(x1, z1 - 0.06, 0.003), p(x0, z1 - 0.06, 0.003)],
          tint(road, 0.74),
        );
      }
    }
  }
}

function piers(out, tier) {
  const n = tier === 'skyline' ? 4 : tier === 'district' ? 6 : 10;
  const sides = tier === 'skyline';
  for (let i = 0; i <= 30; i++) {
    const z = -750 + 50 * i,
      xc = center(z),
      y = level(z) - 3.03,
      capH = 0.92;
    for (const x of [-7.16, 7.16]) {
      const path = [
        [xc + x, z],
        [xc + x, z],
      ];
      loft(
        out,
        'concrete',
        [radialRing(0, 1.0, 1.0, n, path[0]), radialRing(y - capH * 0.22, 1.1, 1.1, n, path[1])],
        tint(concrete, 0.95 + (i % 5) * 0.018),
        { cap: false },
      );
    }
    if (sides) {
      for (const s of [-1, 1]) {
        const zz = z + s * 1.42;
        const a = [xc - 11.5, y - capH, zz],
          b = [xc + 11.5, y - capH, zz],
          c = [xc + 11.5, y + 0.23, zz],
          d = [xc - 11.5, y + 0.23, zz];
        face(out, 'concrete', s === 1 ? [a, b, c, d] : [d, c, b, a], concrete);
      }
    } else {
      box(
        out,
        'concrete',
        [xc - 11.58, y - capH, z - 1.48],
        [xc + 11.58, y + 0.21, z + 1.48],
        tint(concrete, 0.96),
      );
      if (tier !== 'master') continue;
      for (const x of [-7.16, 7.16]) {
        box(
          out,
          'metal',
          [xc + x - 0.42, y + 0.2, z - 0.38],
          [xc + x + 0.42, y + 0.37, z + 0.38],
          shade,
        );
      }
    }
  }
}

function approaches(out, tier) {
  for (const s of [-1, 1]) {
    const root = 750 * s,
      bank = (s === 1 ? 858 : 879) * s;
    const a = Math.min(root, bank),
      b = Math.max(root, bank);
    face(out, 'road', [p(-14, b, -0.06), p(14, b, -0.06), p(14, a, -0.06), p(-14, a, -0.06)], road);
    for (const side of [-1, 1]) {
      const x = side * 14;
      const wall = [p(x, a, 0), p(x, b, -0.03), p(x, b, -7.33), p(x, a, -7.38)];
      face(out, 'concrete', side === 1 ? wall : wall.reverse(), tint(concrete, 0.93));
    }
    const xc = center(root);
    box(
      out,
      'concrete',
      [xc - 15.02, 0, root - 2.35],
      [xc + 15.02, 5.4, root + 2.35],
      tint(concrete, 0.85),
    );
    if (tier !== 'master') continue;
    for (let j = 2; j < 11; j++) {
      const z = root + s * j * 8.2;
      for (const side of [-1, 1]) {
        const x = center(z) + side * 14.09;
        const y = level(z) - 1.63;
        box(
          out,
          'concrete',
          [x - 0.084, y - 1.05, z - 0.124],
          [x + 0.084, y + 0.035, z + 0.124],
          shade,
        );
      }
    }
  }
}

function barriers(out, tier) {
  const step = tier === 'skyline' ? 250 : 50;
  for (let z = -750; z < 750; z += step) {
    const end = z + step;
    face(
      out,
      'concrete',
      [p(10.72, end, 0.16), p(13.72, end, 0.16), p(13.72, z, 0.16), p(10.72, z, 0.16)],
      tint(concrete, 0.89),
    );
    for (const x of [-13.71, -0.28, 0.28, 13.71]) {
      const y = x < -1 || x > 1 ? 0.82 : 0.94;
      const a = p(x, z, 0.006),
        b = p(x, z + step, 0.006),
        c = p(x, z + step, y),
        d = p(x, z, y);
      face(out, 'concrete', [d, c, b, a], tint(concrete, 0.96));
      face(out, 'concrete', [a, b, c, d], tint(concrete, 1.04));
    }
  }
  if (tier === 'skyline') return;
  for (const x of [-12.6, -9.25, -5.85, -1.3, 1.15, 4.61, 7.98, 11.44]) {
    const solid = Math.abs(x) > 11 || Math.abs(x) < 1.5;
    const pitch = solid ? 50 : tier === 'master' ? 11.8 : 29.3;
    for (let z = -749; z < 747; z += pitch) {
      const end = Math.min(750, z + (solid ? pitch : tier === 'master' ? 4.2 : 5.4));
      face(
        out,
        'paint',
        [
          p(x - 0.075, end, 0.012),
          p(x + 0.075, end, 0.012),
          p(x + 0.075, z, 0.012),
          p(x - 0.075, z, 0.012),
        ],
        tint(paint, 0.87),
      );
    }
  }
  for (let z = -704; z < 733; z += tier === 'master' ? 49.5 : 99) {
    const a = p(0.08, z, 0.69),
      b = p(0.08, z, 6.43);
    beam(out, 'metal', a, b, 0.13, 0.13, steel);
    for (const side of [-1, 1]) {
      const c = p(side * 1.18, z + 0.21, 6.73);
      beam(out, 'metal', b, c, 0.082, 0.1, steel);
      beam(out, 'metal', c, p(side * 1.54, z + 0.21, 6.72), 0.21, 0.127, tint(steel, 1.12));
    }
  }
}
function bridge(out, tier) {
  piers(out, tier);
  slab(out, tier);
  approaches(out, tier);
  barriers(out, tier);
}
export const buildMaster = outward((out) => bridge(out, 'master'), { ground: ['road'] });
export const buildDistrict = outward((out) => bridge(out, 'district'), { ground: ['road'] });
export const buildSkyline = outward((out) => bridge(out, 'skyline'), { ground: ['road'], maxTriangles: 1000 });
