/** The sports pavilion's registered vaulted-corner deck and ventilated, grey sail galleries. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  skin: {
    slot: 'wall',
    graph: 'fabric_canvas',
    metallic: 0,
    roughness: 0.81,
  },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.15, roughness: 0.33 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.83 },
  membrane: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.86 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.2, roughness: 0.54 },
};

const plaster = rgb('a9a49a');
const stone = rgb('ada497');
const pavement = rgb('b3a997');
const canvas = rgb('aaa79e');
const roof = rgb('c7c0a8');
const lip = rgb('949183');
const glass = rgb('566063');
const shadow = rgb('464039');
const steel = rgb('7b7d75');
const ochre = rgb('dd9830');
const skylight = rgb('cad0c7');
const tint = (color, k) => color.map((ch) => ch * k);
const quarter = Math.PI / 2;
// Podium and stairs reach below the datum, so that uneven ground never shows a gap.
const footing = -1.5;

function boundary(halfX, halfZ, radius) {
  const short = (halfX - radius) * 2;
  const long = (halfZ - radius) * 2;
  const arc = quarter * radius;
  const edges = [
    [long, (t) => [halfX, halfZ - radius - t * long, 1, 0]],
    [arc, (t) => arcAt(halfX - radius, -halfZ + radius, -quarter * t)],
    [short, (t) => [halfX - radius - t * short, -halfZ, 0, -1]],
    [arc, (t) => arcAt(-halfX + radius, -halfZ + radius, -quarter * (1 + t))],
    [long, (t) => [-halfX, -halfZ + radius + t * long, -1, 0]],
    [arc, (t) => arcAt(-halfX + radius, halfZ - radius, -quarter * (2 + t))],
    [short, (t) => [-halfX + radius + t * short, halfZ, 0, 1]],
    [arc, (t) => arcAt(halfX - radius, halfZ - radius, -quarter * (3 + t))],
  ];
  function arcAt(x, z, a) {
    const nx = Math.cos(a),
      nz = Math.sin(a);
    return [x + radius * nx, z + radius * nz, nx, nz];
  }
  const perimeter = 2 * (short + long) + 4 * arc;
  return (fraction, y, offset = 0) => {
    let distance = (((fraction % 1) + 1) % 1) * perimeter;
    for (const [length, onEdge] of edges) {
      if (distance > length) {
        distance -= length;
        continue;
      }
      const [x, z, nx, nz] = onEdge(distance / length);
      return [x + nx * offset, y, z + nz * offset];
    }
    return [halfX + offset, y, halfZ - radius];
  };
}

const roofEdge = boundary(49.2, 63.6, 25.6);
const podiumEdge = boundary(49.0, 64.0, 24.2);
const outerGlass = boundary(44.8, 59.15, 21.8);
const innerService = boundary(39.7, 55.4, 20.0);
const seal = (loc, levels, n) =>
  levels.map(([y, inset]) => Array.from({ length: n }, (_, i) => loc(i / n, y, inset)));
const face = (out, slot, p, color) => quad(out, slot, p, normalFor(...p.slice(0, 3)), color);

function wall(out, slot, loc, levels, n, color, cap = false) {
  const rings = seal(loc, levels, n);
  loft(out, slot, rings, color, { cap: false });
  if (!cap) return;
  for (const [i, p] of rings.at(-1).entries()) {
    const q = rings.at(-1)[(i + 1) % n];
    out.addTriangle(
      slot,
      'palette:#ffffff',
      [[0, p[1], 0], p, q],
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  }
}

function sectionDeck(out, tier) {
  const n = tier.ring;
  wall(
    out,
    'base',
    podiumEdge,
    [
      [footing, 0.66],
      [2.28, 0.66],
      [2.48, -0.37],
    ],
    n,
    stone,
    true,
  );
  wall(
    out,
    'glass',
    outerGlass,
    [
      [2.49, 0],
      [7.06, 0],
    ],
    n,
    glass,
  );
  wall(
    out,
    'wall',
    innerService,
    [
      [7.04, 0],
      [23.45, 0],
    ],
    n,
    shadow,
  );
  for (const y of [7.16, 11.86, 16.1, 20.65]) {
    wall(
      out,
      'wall',
      roofEdge,
      [
        [y, -4.22],
        [y + 0.19, -3.9],
      ],
      n,
      plaster,
      true,
    );
  }
  wall(
    out,
    'metal',
    roofEdge,
    [
      [7.08, -0.2],
      [7.39, 0.38],
    ],
    n,
    steel,
  );
  wall(
    out,
    'membrane',
    roofEdge,
    [
      [22.84, -1.12],
      [23.55, -1.37],
      [23.98, -2.32],
    ],
    n,
    roof,
    true,
  );
  wall(
    out,
    'metal',
    roofEdge,
    [
      [23.6, -0.72],
      [24, -0.81],
    ],
    n,
    lip,
  );

  if (!tier.glass) return;
  for (let i = 0; i < tier.glass; i++) {
    const t = i / tier.glass;
    beam(out, 'metal', outerGlass(t, 2.5, 0.034), outerGlass(t, 7.1, 0.043), 0.099, 0.113, steel);
  }
  for (const y of [4.65, 6.85])
    wall(
      out,
      'metal',
      outerGlass,
      [
        [y, 0.09],
        [y + 0.075, 0.09],
      ],
      n,
      steel,
    );
}

function sailGallery(out, tier) {
  const count = tier.sails;
  if (!count) {
    wall(
      out,
      'skin',
      roofEdge,
      [
        [7.28, 0.0],
        [14.85, 0.93],
        [23.94, -0.02],
      ],
      tier.ring,
      canvas,
    );
    return;
  }
  for (let i = 0; i < count; i++) {
    const t = (i + 0.035) / count;
    const t1 = (i + 0.83) / count;
    const u = (i + 0.18) / count;
    const v = (i + 0.985) / count;
    const middle = 15.1 + 1.15 * Math.sin((i * quarter) / 9.5);
    const outer = 1.4 + 0.27 * Math.sin((i * quarter) / 4.25);
    const backOffset = -0.56;
    const a = roofEdge(u, 7.34, 0.25);
    const b = roofEdge(v, 7.34, backOffset);
    const c = roofEdge(t, 23.97, 0.14);
    const d = roofEdge(t1, 23.97, backOffset);
    const p = roofEdge(t, middle, outer);
    const q = roofEdge((t1 + v) / 2, middle, backOffset);
    const shade = tint(canvas, 0.89 + (i % 7) * 0.024);
    face(out, 'skin', [a, b, q, p], shade);
    face(out, 'skin', [p, q, d, c], tint(shade, 1.045));
    const back = ([x, y, z]) => [x * 0.9992, y, z * 0.9992];
    face(out, 'skin', [p, q, b, a].map(back), tint(shade, 0.83));
    face(out, 'skin', [c, d, q, p].map(back), tint(shade, 0.85));
    if (tier.struts) {
      for (const [from, to] of [
        [a, p],
        [p, c],
        [b, q],
        [q, d],
      ]) {
        beam(out, 'metal', from, to, 0.05, 0.075, steel);
      }
      if (tier.glass > 100) {
        const inside = roofEdge(t, middle, -3.8);
        beam(out, 'metal', p, inside, 0.075, 0.092, steel);
      }
    }
  }
}

function stair(out, { x, z, w, run, starter, landing, count, direction = 1, rotate = false }) {
  const t = run / count;
  for (let i = 0; i < count; i++) {
    const y = starter + ((landing - starter) * (i + 1)) / count;
    const a = run - (i + 1) * t,
      b = run - i * t + 0.035;
    if (rotate) {
      const from = (direction > 0 ? a : -b) + x,
        to = (direction > 0 ? b : -a) + x;
      box(out, 'base', [from, footing, z - w / 2], [to, y, z + w / 2], pavement);
    } else {
      const from = (direction > 0 ? a : -b) + z,
        to = (direction > 0 ? b : -a) + z;
      box(out, 'base', [x - w / 2, footing, from], [x + w / 2, y, to], pavement);
    }
  }
}

function entries(out, tier) {
  const count = tier.steps;
  stair(out, { x: -1.8, z: 60.8, w: 38, run: 13.6, starter: 0.12, landing: 2.48, count });
  stair(out, { x: 47.7, z: 0, w: 36, run: 8.4, starter: 1.83, landing: 2.48, count, rotate: true });
  stair(out, {
    x: -47.7,
    z: 22,
    w: 31,
    run: 8.6,
    starter: 2.04,
    landing: 2.48,
    count,
    rotate: true,
    direction: -1,
  });
  stair(out, {
    x: -9,
    z: -60.8,
    w: 26,
    run: 8.6,
    starter: 2.18,
    landing: 2.48,
    count,
    direction: -1,
  });
  for (const [x, z, w, d] of [
    [-36, 45, 7.5, 6.1],
    [35, 45, 7.5, 6.1],
    [-35, -48, 7.5, 6.5],
    [35, -48, 7.5, 6.5],
  ]) {
    box(out, 'base', [x - w / 2, footing, z - d / 2], [x + w / 2, 2.47, z + d / 2], pavement);
  }
  // The tall, independent concrete trim of the glazed western honor entrance sits above the plaza terrace.
  box(out, 'wall', [44.8, 6.84, -16.2], [55.3, 7.46, 16.2], plaster);
  for (const z of [-16.2, 15.41]) {
    box(out, 'wall', [44.8, 2.44, z], [55.3, 6.93, z + 0.79], plaster);
  }
  box(out, 'glass', [48.36, 2.48, -12.3], [52.85, 5.83, 12.3], glass);
  box(out, 'metal', [52.82, 5.75, -12.5], [53.03, 6.15, 12.5], ochre);
  for (const z of [-12.53, 11.99]) {
    box(out, 'metal', [52.81, 2.51, z], [53.03, 6.14, z + 0.52], ochre);
  }
  if (tier.struts) {
    for (let j = 0; j <= 9; j++) {
      const z = -11.83 + 2.62 * j;
      box(out, 'metal', [52.82, 2.46, z], [52.97, 5.77, z + 0.09], steel);
    }
  }
  // Main north drop-off, facing the triangular garden.
  box(out, 'wall', [-20.5, 6.72, 57.96], [18.5, 7.22, 64.1], plaster);
  for (const x of [-20.4, -7.15, 5.32, 18.0]) {
    box(out, 'metal', [x - 0.145, 2.48, 63.47], [x + 0.145, 6.76, 63.79], steel);
  }
  box(out, 'glass', [-14.3, 2.48, -65.03], [10.7, 6.17, -60.29], glass);
  box(out, 'wall', [-15, 6.14, -66.25], [11.4, 6.76, -57.4], plaster);
}

function roofDeck(out, tier) {
  if (!tier.lights) return;
  const central = [
    [-45.8, -34],
    [-45.8, 35],
    [-23.5, 59],
    [23.5, 59],
    [45.8, 35],
    [45.8, -34],
    [23.5, -58],
    [-23.5, -58],
  ];
  const bottom = central.map(([x, z]) => [x, 23.87, z]);
  const top = central.map(([x, z]) => [x, 24.0, z]);
  loft(out, 'membrane', [bottom, top], roof, { cap: true });
  const stride = tier.lights === 24 ? 1 : 2;
  for (let i = 0; i < 4; i += stride)
    for (let j = 0; j < 6; j += stride) {
      const x = -25.6 + 17.0 * i;
      const z = -37.4 + 15.05 * j;
      box(out, 'metal', [x - 1.3, 23.98, z - 1.06], [x + 1.3, 24.1, z + 1.06], lip);
      box(out, 'glass', [x - 0.99, 24.09, z - 0.81], [x + 0.99, 24.19, z + 0.81], skylight);
    }
}

function build(out, tier) {
  sectionDeck(out, tier);
  sailGallery(out, tier);
  entries(out, tier);
  roofDeck(out, tier);
}
export const buildSkyline = outward((out) =>
  build(out, { ring: 20, sails: 0, glass: 0, steps: 1, lights: 0, struts: false }), { maxTriangles: 1000 });
export const buildDistrict = outward((out) =>
  build(out, { ring: 40, sails: 78, glass: 31, steps: 4, lights: 6, struts: false }), { maxTriangles: 4000 });
export const buildStreet = outward((out) =>
  build(out, { ring: 64, sails: 156, glass: 86, steps: 8, lights: 24, struts: true }));
export const buildCloseup = outward((out) =>
  build(out, { ring: 96, sails: 156, glass: 132, steps: 13, lights: 24, struts: true }));
