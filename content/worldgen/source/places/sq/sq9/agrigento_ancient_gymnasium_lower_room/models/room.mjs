import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  dress: surface('wall', 'stone_limestone_raw', 0.94),
  worn: surface('foundation', 'stone_limestone_weathered', 0.97),
  soil: surface('foundation', 'stone_sandstone_raw', 0.99),
};
const color = palette({
  limestone: 'c5b69b',
  bright: 'cbbda5',
  dust: 'b0a086',
  bed: 'b9a98d',
  worn: 'aa9a81',
  gray: 'b7ad9d',
  clay: 'aa9677',
  silt: 'baaa8e',
  cement: 'b9b09d',
});
const [c, s] = site.axis;
const world = (x, y, z) => [c * x + s * z, y, -s * x + c * z];
const stock = floorSampler(site.terrainGrid);
const portal = site.thresholdFloor;
const floor = (x, z) => portal - 0.075 - 0.009 * x + 0.008 * (z + 5.5);
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function random(seed, salt) {
  let v = Math.imul(seed + 179, 0x9e3779b1) ^ Math.imul(salt + 77, 0x85ebca6b);
  v = Math.imul(v ^ (v >>> 16), 0x27d4eb2d);
  return ((v ^ (v >>> 13)) >>> 0) / 0x100000000;
}

function stone(out, slot, outline, low, high, tint, id, wear) {
  const [cx, cz] = outline.reduce(
    ([x, z], [u, v]) => [x + u / outline.length, z + v / outline.length],
    [0, 0],
  );
  const height = (fn, x, z) => (typeof fn === 'function' ? fn(x, z) : fn);
  const bottom = outline.map(([x, z]) => world(x, height(low, x, z), z));
  const cap = outline.map(([x, z], i) =>
    world(
      mix(x, cx, wear * 0.33),
      height(high, x, z) + wear * (random(id, i) - 0.43),
      mix(z, cz, wear * 0.33),
    ),
  );
  loft(out, slot, [bottom, cap], tint);
}

function excavation(out, level) {
  const base = site.excavation;
  const jamb = 1.66;
  const augmented = base.flatMap((p, i) => {
    const q = base[(i + 1) % base.length];
    if (i === base.length - 1)
      return [p, ...[jamb, -jamb].map((x) => [x, mix(p[1], q[1], (p[0] - x) / (p[0] - q[0]))])];
    return level === 0 ? [p] : [p, blend(p, q, 0.47)];
  });
  const isJamb = augmented.map((p) => Math.abs(p[0]) === jamb);
  const rings = [
    augmented.map(([x, z], i) =>
      world(isJamb[i] ? x : x * 1.022, stock([x, z]) - 0.008, z * 1.021),
    ),
    augmented.map(([x, z], i) =>
      world(isJamb[i] ? x : x * 0.996, stock([x, z]) - 0.027, z * 0.995),
    ),
    augmented.map(([x, z], i) =>
      world(
        isJamb[i] ? x : x * (0.858 + random(37, i) * 0.067),
        (stock([x, z]) + floor(x, z)) * 0.48,
        z * (0.87 + random(19, i) * 0.064),
      ),
    ),
    augmented.map(([x, z], i) => world(isJamb[i] ? x : x * 0.823, floor(x, z) - 0.024, z * 0.78)),
  ];
  for (const [layer, outer] of rings.slice(0, -1).entries()) {
    const inner = rings[layer + 1];
    for (let i = 0; i < outer.length; i++) {
      const j = (i + 1) % outer.length;
      if (isJamb[i] && isJamb[j]) continue;
      const points = [outer[i], outer[j], inner[j], inner[i]];
      quad(
        out,
        'soil',
        points,
        normalFor(points[0], points[1], points[2]),
        blend(color.dust, color.clay, 0.23 + random(layer, i) * 0.48),
      );
    }
  }
  const workingFloor = base.map(([x, z]) => [x * 0.938, z * 0.911]);
  stone(out, 'soil', workingFloor, (x, z) => floor(x, z) - 0.18, floor, color.bed, 7, 0);
  const doorwayBase = [
    [-2.62, -5.67],
    [-2.62, -4.68],
    [2.62, -4.68],
    [2.62, -5.67],
  ];
  stone(
    out,
    'soil',
    doorwayBase,
    (x, z) => floor(x, z) - 0.19,
    (x, z) => floor(x, z) - 0.047,
    color.bed,
    13,
    0,
  );
  const paving = [
    [-1.62, -5.59],
    [-1.62, -3.66],
    [1.62, -3.52],
    [1.62, -5.59],
  ];
  stone(
    out,
    'soil',
    paving,
    portal - 0.2,
    (x, z) => portal - 0.014 - 0.033 * (z + 5.5),
    color.cement,
    21,
    0.012,
  );
}

function face(out, level, a, b, width, high, id, slot = 'dress') {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  const at = (u, offset) => [
    a[0] + u * dx - (dz / length) * offset,
    a[1] + u * dz + (dx / length) * offset,
  ];
  const rectangle = (a, b, w) => [at(a, -w), at(a, w), at(b, w), at(b, -w)];
  const bottom = (x, z) => floor(x, z) - 0.1;
  const foundation = (x, z) => floor(x, z) + 0.125;
  stone(out, 'worn', rectangle(0, 1, width * 0.56), bottom, foundation, color.worn, id, 0.021);
  const count = Math.max(1, Math.ceil(length / [3.5, 1.9, 1.23, 0.97][level]));
  const st = [
    0,
    ...Array.from({ length: count - 1 }, (_, i) => (i + 1 + (random(id, i) - 0.5) * 0.66) / count),
    1,
  ];
  for (let i = 0; i < count; i++) {
    const code = id * 83 + i * 31;
    const edge = rectangle(
      st[i] + 0.018 / length,
      st[i + 1] - 0.018 / length,
      width * (0.425 + random(code, 11) * 0.088),
    );
    const shape =
      level < 2
        ? edge
        : edge.flatMap((p, i) => [
            blend(p, edge[(i + 3) % 4], 0.09 + random(code, i) * 0.09),
            blend(p, edge[(i + 1) % 4], 0.1),
          ]);
    const top = (x, z) => floor(x, z) + high * (0.72 + random(code, 9) * 0.32);
    const tint = blend(
      color.limestone,
      i % 3 === 1 ? color.gray : color.bright,
      random(code, 5) * 0.69,
    );
    stone(
      out,
      slot,
      shape,
      (x, z) => floor(x, z) + 0.092,
      top,
      tint,
      code,
      level >= 2 ? 0.068 : 0.036,
    );
  }
}

function build(out, level) {
  excavation(out, level);
  face(out, level, [-11.1, -5.16], [-4.42, -5.19], 0.75, 0.5, 37);
  face(out, level, [-10.93, -4.48], [-10.45, -2.23], 0.58, 0.38, 51, 'worn');
  face(out, level, [-10.17, -1.9], [-9.42, 0.16], 0.58, 0.29, 65, 'worn');
  face(out, level, [-7.41, 3.43], [-4.62, 3.55], 0.66, 0.29, 83, 'worn');
  face(out, level, [-4.02, 3.51], [2.39, 3.6], 0.88, 0.63, 103);
  face(out, level, [2.56, 3.66], [4.05, 3.29], 0.79, 0.51, 117);
  face(out, level, [4.04, 3.18], [4.2, 0.94], 0.68, 0.32, 129, 'worn');
  face(out, level, [4.4, -3.19], [4.29, -4.62], 0.56, 0.32, 149, 'worn');
  face(out, level, [-8.56, -4.35], [-5.96, -4.29], 0.62, 0.24, 161, 'dress');
  if (level >= 2) {
    const pieces = [
      [-5.4, 1.78, 0.29],
      [-4.8, 1.91, 0.36],
      [-5.68, 2.06, 0.31],
      [-9.43, 1.85, 0.4],
      [-7.12, -1.7, 0.34],
      [3.88, 0.05, 0.28],
    ];
    for (const [i, [x, z, w]] of pieces.entries()) {
      const p = [
        [x - w, z - w * 0.59],
        [x - w * 0.75, z + w * 0.65],
        [x + w * 0.72, z + w * 0.88],
        [x + w * 0.93, z - w * 0.43],
      ];
      stone(
        out,
        'worn',
        p,
        (x, z) => floor(x, z) - 0.016,
        (x, z) => floor(x, z) + 0.092 + random(181, i) * 0.092,
        blend(color.worn, color.silt, random(199, i) * 0.67),
        187 + i,
        0.054,
      );
    }
  }
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['soil'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['soil'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['soil'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['soil'] });
export const buildMaster = buildCloseup;
