import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  oldBrick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.94 },
  firedBrick: { slot: 'trim', graph: 'brick_stack', roughness: 0.92 },
  earth: { slot: 'roof', graph: 'earth_adobe', roughness: 0.97 },
};

const pale = rgb('a77d58');
const brick = rgb('b4865c');
const repaired = rgb('bf9066');
const compacted = rgb('a5815c');
const earth = rgb('b49672');
const outlays = [0.3, 0.08, 0.16, 0.18];
const lostFacing = [
  [
    [0.17, 0.15, 1.8],
    [0.83, 0.13, 2.6],
  ],
  [
    [0.24, 0.18, 3.05],
    [0.78, 0.15, 1.4],
  ],
  [
    [0.12, 0.14, 2.68],
    [0.73, 0.12, 1.85],
  ],
  [
    [0.23, 0.12, 1.76],
    [0.88, 0.19, 3.2],
  ],
];
const { u, v } = controls.frame;
const outline = [
  [52.6, -52.1],
  [52.6, 52.1],
  [-52.6, 52.1],
  [-52.6, -52.1],
];
const entrances = [0.515, 0.535, 0.494, 0.485];

function site(x, y, z) {
  return [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
}

function plan(side, station, inset, y) {
  const [x, z] = outline[side];
  const [a, b] = outline[(side + 1) % 4];
  return site((x + (a - x) * station) * inset, y, (z + (b - z) * station) * inset);
}

function relief(a, b, y) {
  return 0.59 * Math.sin(a * 7.9 + y * 0.28 + b) + 0.31 * Math.cos(a * 28 + b * 0.91);
}

function face(out, side, left, right, rim, low, high, material, tint) {
  quad4(
    out,
    material,
    plan(side, left, rim, low),
    plan(side, left, rim, high(left)),
    plan(side, right, rim, high(right)),
    plan(side, right, rim, low),
    tint,
  );
}

function top(out, material, a, b, c, d, tint) {
  quad4(out, material, a, d, c, b, tint);
}

function stepRun(out, side, tier, lod) {
  const middle = entrances[side];
  const width = tier.gap;
  const left = middle - width / 2,
    right = middle + width / 2;
  const stairs = [3, 14, 23, 34][lod];
  const inner = tier.rim - (side === 1 ? 0.199 : 0.145);
  for (let i = 0; i < stairs; i++) {
    const before = tier.rim + (inner - tier.rim) * (i / stairs);
    const after = tier.rim + (inner - tier.rim) * ((i + 1) / stairs);
    const bottom = tier.base + (tier.walk - tier.base) * (i / stairs);
    const top = tier.base + (tier.walk - tier.base) * ((i + 1) / stairs);
    const a = plan(side, left, before, top),
      b = plan(side, right, before, top);
    const c = plan(side, left, after, top),
      d = plan(side, right, after, top);
    quad4(out, 'firedBrick', a, c, d, b, i % 5 === 2 ? repaired : pale);
    face(out, side, left, right, before, bottom, () => top, 'oldBrick', brick);
    const shoulder = before * 1.02;
    if (i + 1 < stairs) {
      quad4(
        out,
        'oldBrick',
        a,
        plan(side, left, shoulder, tier.walk),
        plan(side, left, after, tier.walk),
        c,
        brick,
      );
      quad4(
        out,
        'oldBrick',
        b,
        d,
        plan(side, right, after, tier.walk),
        plan(side, right, shoulder, tier.walk),
        brick,
      );
    }
  }
  if (tier.inner < inner)
    top(
      out,
      'firedBrick',
      plan(side, left, inner, tier.walk),
      plan(side, right, inner, tier.walk),
      plan(side, right, tier.inner, tier.walk),
      plan(side, left, tier.inner, tier.walk),
      brick,
    );
}

function terrace(out, tier, idx, lod) {
  for (let side = 0; side < 4; side++) {
    const low = tier.base;
    const high = (station) => {
      const chipping = tier.roughness * relief(station, side + idx * 1.92, tier.top);
      const loss =
        idx === 0
          ? 0
          : lostFacing[side].reduce(
              (depth, [center, width, height]) =>
                depth + height * Math.max(0, 1 - Math.abs(station - center) / width),
              0,
            );
      return tier.top + chipping - loss * (idx === 1 ? 0.88 : 1.23);
    };
    const middle = entrances[side];
    const gap = tier.gap ? [middle - tier.gap / 2, middle + tier.gap / 2] : [0.5, 0.5];
    const groups = [0, gap[0], gap[1], 1];
    for (const group of [0, 2]) {
      const segments = [3, 9, 15, 21][lod];
      for (let j = 0; j < segments; j++) {
        const left = groups[group] + (groups[group + 1] - groups[group]) * (j / segments);
        const right = groups[group] + (groups[group + 1] - groups[group]) * ((j + 1) / segments);
        const tint = (side + j + idx) % 9 === 1 ? pale : brick;
        face(out, side, left, right, tier.rim, low, high, 'oldBrick', tint);
        if (idx > 0 && j % (lod >= 2 ? 2 : 3) === 0) {
          const knee = left + (right - left) * (lod >= 2 ? 0.21 : 0.32);
          const depth = outlays[side] + (idx === 2 ? 0.45 : 0.68);
          const outer = tier.rim + depth / 52;
          face(out, side, left, knee, outer, low, high, 'firedBrick', repaired);
          for (const [x, outerFirst] of [
            [left, false],
            [knee, true],
          ]) {
            const a = plan(side, x, outerFirst ? outer : tier.rim, low);
            const b = plan(side, x, outerFirst ? tier.rim : outer, low);
            quad4(
              out,
              'firedBrick',
              a,
              plan(side, x, outerFirst ? outer : tier.rim, high(x)),
              plan(side, x, outerFirst ? tier.rim : outer, high(x)),
              b,
              brick,
            );
          }
          top(
            out,
            'firedBrick',
            plan(side, left, tier.rim, high(left)),
            plan(side, left, outer, high(left)),
            plan(side, knee, outer, high(knee)),
            plan(side, knee, tier.rim, high(knee)),
            repaired,
          );
        }
        const land = tier.inner;
        top(
          out,
          'earth',
          plan(side, left, land, tier.walk),
          plan(side, left, tier.rim, high(left)),
          plan(side, right, tier.rim, high(right)),
          plan(side, right, land, tier.walk),
          compacted,
        );
      }
    }
    if (tier.gap) stepRun(out, side, tier, lod);
  }
}

function mound(out, lod) {
  const rows = [6, 15, 21, 21][lod];
  const profile = [
    [0.588, 14.37],
    [0.52, 16.1],
    [0.427, 19.25],
    [0.31, 22.4],
    [0.163, 23.95],
  ];
  const vertex = (side, i, j) => {
    const [width, height] = profile[j];
    const station = i / rows;
    const a = (side + station) * 1.57079632679;
    const varied =
      width +
      (j === 0 ? 0 : 0.042 * Math.sin(a * 3 + j * 0.89) + 0.018 * Math.cos(a * 7 - j * 0.65));
    const erosion = 1.07 * Math.sin(a * 5 + j * 1.9) + 0.53 * Math.cos(a * 13 + j * 0.9);
    const p = plan(side, station, varied, height + (j === 0 ? 0 : erosion));
    return [p[0] - j * 0.61, p[1], p[2] - j * 0.94];
  };
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < rows; i++) {
      for (let j = 1; j < profile.length; j++) {
        const a = vertex(side, i, j - 1),
          b = vertex(side, i + 1, j - 1);
        const c = vertex(side, i, j),
          d = vertex(side, i + 1, j);
        const shade = 0.95 + 0.051 * Math.sin(i * 1.64 + j * 0.97 + side * 1.27);
        const tint = earth.map((value) => value * shade);
        tri(out, 'earth', a, c, d, tint);
        tri(out, 'earth', a, d, b, tint);
      }
      const summit = profile.length - 1;
      tri(
        out,
        'earth',
        vertex(side, i, summit),
        site(1.9, 25.05, -4.1),
        vertex(side, i + 1, summit),
        earth,
      );
    }
  }
}

function build(out, lod) {
  terrace(
    out,
    { rim: 1, inner: 0.934, base: -3.7, top: 1.17, walk: 1.17, roughness: 0.08 },
    0,
    lod,
  );
  terrace(
    out,
    { rim: 0.934, inner: 0.763, base: 1.14, top: 6.3, walk: 6.3, roughness: 0.91, gap: 0.068 },
    1,
    lod,
  );
  terrace(
    out,
    { rim: 0.763, inner: 0.572, base: 6.19, top: 14.76, walk: 14.76, roughness: 1.07, gap: 0.073 },
    2,
    lod,
  );
  mound(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
