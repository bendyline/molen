import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'foundation', roughness: 0.93, metallic: 0 },
  dampBrick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.97, metallic: 0 },
  clay: { graph: 'earth_rammed', slot: 'trim', roughness: 0.98, metallic: 0 },
  turf: {
    localRef: 'palette:#ffffff',
    name: 'Low grass on the brick terraces',
    slot: 'roof',
    roughness: 0.99,
    metallic: 0,
  },
};

const ochreBrick = [0.47, 0.23, 0.155];
const upperBrick = [0.53, 0.28, 0.188];
const darkBrick = [0.43, 0.19, 0.138];
const wetBrick = [0.365, 0.177, 0.132];
const earth = [0.33, 0.245, 0.135];
const grass = [0.205, 0.29, 0.105];
const darkGrass = [0.166, 0.24, 0.09];
const dryGrass = [0.26, 0.315, 0.12];

const levels = [
  {
    halfX: 13.105,
    halfZ: 13.305,
    base: 0,
    high: 0.77,
    inset: 0.86,
    offsets: [-9.1, -5.5, -2.2, 2.1, 5.4, 9.1],
    tint: darkBrick,
  },
  {
    halfX: 10.4,
    halfZ: 10.6,
    base: 0.75,
    high: 1.53,
    inset: 0.68,
    offsets: [-7.6, -4.5, -1.9, 1.9, 4.5, 7.6],
    tint: ochreBrick,
  },
  {
    halfX: 7.52,
    halfZ: 7.68,
    base: 1.51,
    high: 2.37,
    inset: 0.53,
    offsets: [-5.1, -2.6, 2.6, 5.1],
    tint: upperBrick,
  },
  {
    halfX: 4.8,
    halfZ: 4.78,
    base: 2.35,
    high: 3.06,
    inset: 0.31,
    offsets: [-2.8, 2.8],
    tint: ochreBrick,
  },
];

function terrace(out, level, detail) {
  const { halfX, halfZ, base, high, inset, offsets, tint } = level;
  const insideX = halfX - inset;
  const insideZ = halfZ - inset;
  const face = base === 0 ? 'dampBrick' : 'brick';
  box(out, face, [-insideX, base, -insideZ], [insideX, high, insideZ], tint);
  const piers =
    detail === 0 && offsets.length > 4 ? offsets.filter((_, i) => i !== 1 && i !== 4) : offsets;
  for (const [i, p] of piers.entries()) {
    const radius = (i % 3 === 0 ? 0.79 : 0.61) * (insideX / 12) + 0.23;
    const sideDepth = i % 3 === 1 ? inset * 0.72 : inset;
    const wornHeight = high - (i % 3 === 1 ? 0.062 : 0);
    const faceTint = i % 3 === 1 ? darkBrick : tint;
    box(
      out,
      face,
      [p - radius, base, insideZ],
      [p + radius, wornHeight, insideZ + sideDepth],
      faceTint,
    );
    box(out, face, [-p - radius, base, -insideZ - sideDepth], [-p + radius, high, -insideZ], tint);
    box(
      out,
      face,
      [insideX, base, p - radius],
      [insideX + sideDepth, wornHeight, p + radius],
      tint,
    );
    box(
      out,
      face,
      [-insideX - sideDepth, base, -p - radius],
      [-insideX, high, -p + radius],
      faceTint,
    );
  }
  const inner = detail === 0 ? 0.36 : 0.31;
  const grassY = high + (base > 2 ? 0.055 : 0.028);
  box(
    out,
    'turf',
    [-insideX + inner, high, -insideZ + inner],
    [insideX - inner, grassY, insideZ - inner],
    grass,
  );
  if (detail > 0) {
    for (const [i, p] of offsets.entries()) {
      const x = p + 0.73;
      const z = (i % 2 ? 1 : -1) * (insideZ - 0.8);
      const y = grassY + 0.004;
      quad(
        out,
        'turf',
        [
          [x - 0.51, y, z + 0.36],
          [x + 0.57, y, z + 0.42],
          [x + 0.41, y, z - 0.21],
          [x - 0.35, y, z - 0.22],
        ],
        [0, 1, 0],
        i % 3 ? darkGrass : dryGrass,
      );
    }
  }
  if (detail > 0) {
    for (const p of offsets) {
      const x0 = p - 0.4;
      const x1 = p + 0.38;
      const z0 = insideZ - 0.63;
      const z1 = insideZ - 0.05;
      const y = high + 0.014;
      quad(
        out,
        'clay',
        [
          [x0, y, z1],
          [x1, y, z1],
          [x1, y, z0],
          [x0, y, z0],
        ],
        [0, 1, 0],
        earth,
      );
      if (Math.abs(p) > 2.4) {
        const z = -insideZ + 0.18;
        quad(
          out,
          'turf',
          [
            [x0, y, z + 0.09],
            [x1, y, z + 0.09],
            [x1, y, z],
            [x0, y, z],
          ],
          [0, 1, 0],
          darkGrass,
        );
      }
    }
  }
}

function approach(out, detail) {
  for (let level = 0; level < levels.length; level++) {
    const current = levels[level];
    const treadTop = current.high + 0.032;
    const width = 2.28 - level * 0.24;
    const endZ = current.halfZ - current.inset - 0.08;
    const run = level === 0 ? 1.68 : 1.93 - level * 0.09;
    const startZ = endZ + run;
    const count = [2, 3, 5, 5][detail];
    const startY = current.base;
    for (let i = 0; i < count; i++) {
      const y = startY + ((treadTop - startY) * (i + 1)) / count;
      const z = startZ - (i * run) / count;
      const backZ = Math.max(endZ, z - run / count);
      box(
        out,
        'brick',
        [-width / 2, startY, backZ],
        [width / 2, y, z],
        i % 2 === 0 ? ochreBrick : upperBrick,
      );
    }
    const shoulders = width / 2 + 0.28;
    for (const direction of [-1, 1]) {
      const x = direction * shoulders;
      box(
        out,
        'dampBrick',
        [x - 0.13, startY, endZ - 0.04],
        [x + 0.13, startY + 0.18, endZ + run * 0.78],
        darkBrick,
      );
    }
  }
}

function weathering(out) {
  for (const { halfX, halfZ, base, high, inset, offsets } of levels) {
    const x = halfX - inset + 0.012;
    const z = halfZ - inset + 0.012;
    for (const [i, p] of offsets.entries()) {
      const y0 = base + 0.09 + (i % 3) * 0.06;
      const y1 = Math.min(high - 0.16, y0 + 0.085);
      const start = p - 0.68;
      const end = p + 0.47;
      quad(
        out,
        'dampBrick',
        [
          [start, y0, z],
          [end, y0, z],
          [end, y1, z],
          [start, y1, z],
        ],
        [0, 0, 1],
        wetBrick,
      );
      quad(
        out,
        'dampBrick',
        [
          [x, y0, end],
          [x, y0, start],
          [x, y1, start],
          [x, y1, end],
        ],
        [1, 0, 0],
        wetBrick,
      );
    }
  }
  for (const [x, z, width] of [
    [-3.2, 2.4, 1.1],
    [1.3, 3.1, 1.9],
    [2.0, -1.3, 0.9],
    [-1.4, -2.3, 1.6],
  ]) {
    const y = levels.at(-1).high + 0.056;
    quad(
      out,
      'turf',
      [
        [x, y, z + 0.24],
        [x + width, y, z + 0.3],
        [x + width * 0.88, y, z],
        [x + 0.2, y, z - 0.04],
      ],
      [0, 1, 0],
      dryGrass,
    );
  }
}

function build(out, detail) {
  for (const level of levels) terrace(out, level, detail);
  approach(out, detail);
  if (detail === 3) weathering(out);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
