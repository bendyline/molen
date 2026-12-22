import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.94 },
  slabs: { slot: 'roof', graph: 'concrete_plain', roughness: 0.97 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  glazing: { slot: 'window', graph: 'window_sliding', roughness: 0.74 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  timber: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.88 },
};
const c = {
  cream: rgb('c0b9a5'),
  shelter: rgb('a39d8d'),
  cement: rgb('b4ad9c'),
  darker: rgb('91877b'),
  lightCement: rgb('ccc2a8'),
  roof: rgb('89897d'),
  glass: rgb('627981'),
  tinted: rgb('677c6e'),
  cool: rgb('839698'),
  darkGlass: rgb('4f5551'),
  red: rgb('a7513f'),
  yellow: rgb('a58344'),
  deepBlue: rgb('475d72'),
  black: rgb('565047'),
  entry: rgb('64513b'),
};
const { u, v } = site.axes;
const project = ([x, y, z]) => [u[0] * x + v[0] * z, y, u[1] * x + v[1] * z];
const mapped = (out) => ({
  addQuad(slot, material, pts, normal, uv, color) {
    out.addQuad(slot, material, pts.map(project), project(normal), uv, color);
  },
  addTriangle(slot, material, pts, normal, uv, color) {
    out.addTriangle(slot, material, pts.map(project), project(normal), uv, color);
  },
});
function prism(out, slot, shape, lo, hi, color, upper = slot, upperColor = color) {
  const ring = outwardRing(shape);
  const point = (p, y) => [p[0], y, p[1]];
  for (let j = 0; j < ring.length; j++) {
    const a = ring[j],
      b = ring[(j + 1) % ring.length];
    quad4(out, slot, point(a, lo), point(b, lo), point(b, hi), point(a, hi), color);
  }
  const ids = earcut(ring.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, d] = ids.slice(i, i + 3).map((j) => ring[j]);
    const cross = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    const [l, r] = cross < 0 ? [b, d] : [d, b];
    tri(out, upper, point(a, hi), point(l, hi), point(r, hi), upperColor);
  }
}
const outer = {
  west: wallFace([-22.54, -12.86], [-22.35, 34.61]),
  east: wallFace([23.56, 34.42], [23.56, -13.08]),
  south: wallFace([-22.35, 34.61], [23.56, 34.42]),
};
const inner = {
  west: wallFace([-13.88, 25.61], [-13.88, -12.8]),
  east: wallFace([14.84, -13.25], [14.84, 25.59]),
  south: wallFace([14.84, 25.59], [-13.88, 25.61]),
};
const roof = 14.71;
const upperDeck = 9.04;
const commons = 5.35;
const basement = -8.5;
const use = (out, slot, f, a, b, lo, hi, d, tint) => {
  if (b - a < 0.008 || hi - lo < 0.008) return;
  const points = [f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d)];
  if (slot !== 'glazing') {
    quad4(out, slot, ...points, tint);
    return;
  }
  const [nx, nz] = f.normal;
  const lightUv = [
    [0.19, 0.2],
    [0.81, 0.2],
    [0.81, 0.82],
    [0.19, 0.82],
  ];
  out.addQuad(slot, 'metric:uv', points, [nx, 0, nz], lightUv, tint);
};
const palette = [c.glass, c.cool, c.glass, c.tinted, c.glass, c.darkGlass];
function loggias(out, f, detail, count) {
  const a = 1.02,
    b = f.length - 1.02,
    step = (b - a) / count;
  for (const y of [upperDeck, upperDeck + 2.42]) {
    const waist = y + 0.72,
      head = y + 2.26;
    fbox(out, 'concrete', f, 0, f.length, y, waist, -0.08, 0.13, c.cement);
    fbox(out, 'slabs', f, 0, f.length, y - 0.18, y + 0.08, -1.15, 0.29, c.cream, { bottom: true });
    if (detail === 0) {
      use(out, 'glazing', f, a, b, waist, head, -0.14, c.darkGlass);
      continue;
    }
    const depth = detail === 1 ? -0.25 : -1.02;
    use(out, 'glazing', f, a, b, waist, head, depth, c.glass);
    for (let i = 0; i < count; i++) {
      const p = a + i * step;
      if (detail === 1) {
        use(out, 'concrete', f, p - 0.092, p + 0.092, waist, head, 0.008, c.cream);
        continue;
      }
      fbox(out, 'concrete', f, p - 0.095, p + 0.095, waist, head, depth + 0.009, 0.145, c.cream);
      if (detail >= 3) {
        use(
          out,
          'glazing',
          f,
          p + 0.12,
          p + step - 0.094,
          waist + 0.035,
          head - 0.022,
          depth + 0.017,
          palette[i % palette.length],
        );
        use(
          out,
          'metal',
          f,
          p + step * 0.51,
          p + step * 0.51 + 0.034,
          waist,
          head,
          depth + 0.036,
          c.black,
        );
      }
    }
    fbox(out, 'concrete', f, a - 0.094, a + 0.045, waist, head, -1.15, 0.145, c.cement);
    fbox(out, 'concrete', f, b - 0.094, b + 0.045, waist, head, -1.15, 0.145, c.cement);
  }
  for (const [a, b] of [
    [0, 1.07],
    [f.length - 1.07, f.length],
  ])
    fbox(out, 'concrete', f, a, b, upperDeck, roof, -0.92, 0.13, c.lightCement);
}
function waves(out, f, a, b, y, hi, detail, phase) {
  const shade = [c.cool, c.glass, c.glass, c.tinted, c.cool, c.darkGlass, c.glass];
  const measures = [0.44, 0.54, 1.02, 1.26, 0.69, 0.53, 0.38, 1.38, 0.86, 0.46];
  use(out, 'glazing', f, a, b, y, hi, -0.46, c.glass);
  if (detail === 0) {
    use(out, 'concrete', f, a, b, y - 0.15, y + 0.18, 0.18, c.cement);
    use(out, 'concrete', f, a, b, hi - 0.12, hi + 0.21, 0.19, c.cement);
    return;
  }
  fbox(out, 'concrete', f, a, b, y - 0.15, y + 0.18, -0.61, 0.18, c.cement);
  fbox(out, 'concrete', f, a, b, hi - 0.12, hi + 0.21, -0.61, 0.19, c.cement);
  for (let pos = a, j = phase; pos < b - 0.11; j++) {
    const width = Math.min(b - pos, measures[j % measures.length] * (detail === 1 ? 2 : 1));
    if (detail >= 2 && width > 0.18)
      use(
        out,
        'glazing',
        f,
        pos + 0.075,
        pos + width - 0.035,
        y + 0.19,
        hi - 0.125,
        -0.435,
        shade[j % shade.length],
      );
    fbox(out, 'concrete', f, pos, pos + 0.068, y + 0.16, hi - 0.12, -0.45, 0.025, c.shelter);
    if (detail >= 3 && width > 0.65)
      use(
        out,
        'metal',
        f,
        pos + 0.074,
        pos + width - 0.032,
        y + (hi - y) * 0.61,
        y + (hi - y) * 0.61 + 0.032,
        -0.42,
        c.black,
      );
    pos += width;
  }
}
function wingDeck(out, a, b, x1, x2, y) {
  abox(out, 'slabs', [x1, y - 0.27, a], [x2, y, b], c.cream);
}
function wings(out, detail) {
  const sections = [
    [-22.55, -13.86, -12.87, 25.61],
    [14.84, 23.59, -13.28, 25.61],
    [-22.54, 23.59, 25.61, 34.63],
  ];
  for (const [a, b, z0, z1] of sections) {
    wingDeck(out, z0, z1, a, b, roof);
    wingDeck(out, z0, z1, a, b, upperDeck + 0.08);
  }
  for (const [key, f] of Object.entries(outer)) {
    loggias(out, f, detail, key === 'south' ? 24 : 23);
    fbox(out, 'concrete', f, 0, f.length, roof - 0.1, roof + 1.08, -0.17, 0.15, c.cream);
    use(out, 'concrete', f, 0, f.length, 13.64, roof, 0.095, c.cement);
  }
  for (const f of Object.values(inner)) {
    fbox(out, 'concrete', f, 0, f.length, roof - 0.16, roof + 0.99, -0.18, 0.08, c.cream);
    if (detail === 0) {
      use(out, 'concrete', f, 0, f.length, upperDeck, roof, 0.02, c.cream);
      continue;
    }
    for (const level of [upperDeck, upperDeck + 2.42]) {
      fbox(out, 'concrete', f, 0, f.length, level - 0.03, level + 1.2, -0.19, 0.02, c.cream);
      use(out, 'glazing', f, 0.26, f.length - 0.24, level + 1.22, level + 2.09, -0.13, c.darkGlass);
      fbox(out, 'concrete', f, 0, f.length, level + 2.08, level + 2.4, -0.2, 0.0, c.cement);
    }
  }
  waves(out, outer.east, 1.23, outer.east.length - 1.28, commons + 0.18, 8.74, detail, 3);
  waves(out, outer.west, 2.02, outer.west.length - 1.2, commons + 0.18, 8.74, detail, 6);
  waves(out, outer.south, 2.92, outer.south.length - 4.72, commons + 0.18, 8.74, detail, 0);
  if (detail > 0) {
    waves(out, outer.east, 14.84, outer.east.length - 1.2, 2.09, commons - 0.21, detail, 4);
    waves(out, outer.west, 3.61, 24.84, 2.31, commons - 0.21, detail, 7);
    abox(out, 'slabs', [-22.51, 2.06, -9.28], [-14.36, 2.33, 11.96], c.cement);
    abox(out, 'concrete', [-22.52, 2.33, -9.29], [-14.38, commons, -9.04], c.cement);
    abox(out, 'concrete', [-22.46, 2.33, 11.75], [-14.38, commons, 11.99], c.cement);
    waves(out, inner.west, 13.62, 35.06, 2.38, commons - 0.22, detail, 6);
    waves(out, inner.west, 2.16, inner.west.length - 2.46, commons + 0.1, 8.74, detail, 0);
    waves(out, inner.east, 1.2, inner.east.length - 2.13, commons + 0.13, 8.74, detail, 5);
  }
  wingDeck(out, -12.87, 25.61, -22.55, -13.86, commons);
  wingDeck(out, -13.28, 25.61, 14.84, 23.59, commons);
  wingDeck(out, 25.61, 34.63, -22.54, 23.59, commons);
  for (const x of [-21.86, -14.47, 15.71, 22.84]) {
    for (const z of detail === 0
      ? [-11.76, 12.36, 29.8]
      : [-11.76, -4.2, 4.12, 12.36, 20.56, 29.8]) {
      const thick = z < 4 ? 0.69 : 0.59;
      abox(
        out,
        'base',
        [x - thick / 2, basement, z - 0.4],
        [x + thick / 2, commons, z + 0.44],
        c.darker,
      );
    }
  }
  for (const x of detail === 0 ? [-8.75, 9.46] : [-8.75, -2.9, 3.2, 9.46])
    abox(out, 'base', [x - 0.39, basement, 31.48], [x + 0.38, commons, 32.22], c.darker);
  for (const x of [-22.56, 21.86])
    abox(out, 'concrete', [x, basement, 32.48], [x + 1.68, roof, 34.62], c.lightCement);
  const northEnds = [
    wallFace([14.86, -13.26], [23.54, -13.26]),
    wallFace([-22.56, -12.82], [-13.91, -12.82]),
  ];
  for (const f of northEnds)
    fbox(out, 'concrete', f, 0, f.length, commons, roof, -0.35, 0.044, c.cream);
}
function chapel(out, detail) {
  const main = [
    [-22.71, -19.77],
    [-22.61, -31.92],
    [19.28, -31.86],
    [19.27, -19.64],
  ];
  prism(out, 'concrete', main, basement, 18.88, c.cement, 'slabs', c.roof);
  for (const f of [
    wallFace(main[1], main[2]),
    wallFace(main[2], main[3]),
    wallFace(main[3], main[0]),
    wallFace(main[0], main[1]),
  ])
    fbox(out, 'concrete', f, 0, f.length, 18.88, 19.68, -0.19, 0.025, c.cream);
  const outerArchive = site.plan.chapel[0];
  const crypt = outerArchive.slice(3, 18);
  prism(out, 'concrete', crypt, -5.2, 4.42, c.cement, 'slabs', c.roof);
  const annex = outerArchive.slice(17);
  prism(out, 'concrete', annex, -4.14, 6.82, c.shelter, 'slabs', c.roof);
  const bell = wallFace([-22.63, -30.63], [-22.67, -23]);
  fbox(out, 'concrete', bell, 0.32, 1.48, 19.1, 24.1, -0.97, 0.03, c.cream);
  fbox(out, 'concrete', bell, 4.03, 5.08, 19.1, 24.1, -0.97, 0.03, c.cream);
  fbox(out, 'concrete', bell, 0.31, 5.08, 23.6, 24.38, -1.06, 0.11, c.lightCement);
  fbox(out, 'metal', bell, 2.7, 3.02, 21.55, 22.7, -0.62, -0.31, c.black);
  fbox(out, 'metal', bell, 2.38, 3.35, 21.39, 21.66, -0.71, -0.2, c.black);
  const f = wallFace(main[3], main[2]);
  use(out, 'glazing', f, 1.72, 1.98, 7.16, 18.78, 0.008, c.darkGlass);
  fbox(out, 'timber', f, 4.53, 7.31, 3.26, 6.56, 0.013, 0.14, c.red);
  if (detail > 1) {
    const frames = [
      [-0.15, -36.76],
      [6.75, -38.99],
      [12.16, -39.73],
    ];
    for (const [i, [x, z]] of frames.entries()) {
      const p = [
        [x - 1.12, z + 0.51],
        [x + 0.83, z + 0.59],
        [x + 1.18, z - 1.33],
        [x - 0.6, z - 1.47],
      ];
      prism(
        out,
        'concrete',
        p,
        4.42,
        5.67 + i * 0.11,
        c.lightCement,
        'metal',
        [c.yellow, c.red, c.deepBlue][i],
      );
    }
    const long = wallFace(main[2], main[1]);
    use(out, 'glazing', long, 4.09, long.length - 7.35, 17.81, 18.13, 0.013, c.darkGlass);
  }
}
function courtyard(out, detail) {
  const deck = 5.12;
  abox(out, 'slabs', [-14.02, deck - 0.38, 3.19], [14.86, deck, 6.63], c.cement);
  abox(out, 'slabs', [-7.03, deck - 0.38, -19.88], [-2.53, deck, 3.19], c.cement);
  abox(out, 'slabs', [-6.86, deck - 0.38, 6.63], [-2.53, deck, 25.85], c.cement);
  abox(out, 'slabs', [-14.02, 7.67, 3.19], [14.86, 7.9, 6.63], c.roof);
  abox(out, 'slabs', [-7.03, 7.67, -19.88], [-2.53, 7.9, 3.19], c.roof);
  abox(out, 'slabs', [-6.86, 7.67, 6.63], [-2.53, 7.9, 25.85], c.roof);
  const gallery = [
    wallFace([-14.02, 6.63], [14.86, 6.63]),
    wallFace([-7.03, -19.88], [-7.03, 3.19]),
    wallFace([-6.86, 6.63], [-6.86, 25.85]),
    wallFace([14.86, 3.19], [-13.98, 3.19]),
    wallFace([-2.53, 3.19], [-2.53, -19.88]),
    wallFace([-2.53, 25.85], [-2.53, 6.63]),
  ];
  for (const f of gallery) {
    use(out, 'glazing', f, 0.04, f.length - 0.04, deck + 0.12, 7.63, -0.105, c.darkGlass);
    if (detail > 0)
      for (let j = 0.26; j < f.length - 0.18; j += detail > 1 ? 1.12 : 2.25)
        use(out, 'concrete', f, j, j + 0.11, deck + 0.1, 7.67, -0.037, c.cream);
  }
  for (const [x, z] of [
    [-11.3, 4.39],
    [-3.97, -13.71],
    [-3.97, -3.91],
    [-3.96, 17.4],
    [11.47, 4.06],
  ])
    abox(out, 'base', [x - 0.34, basement, z - 0.32], [x + 0.34, deck, z + 0.32], c.darker);
  const o = site.plan.oratory[0];
  prism(out, 'concrete', o, -1.28, 6.84, c.cream, 'slabs', c.roof);
  const x0 = 7.9,
    x1 = 13.4,
    z0 = 10.09,
    z1 = 15.25;
  const p = [11.48, 13.43, 11.44],
    a = [x0, 6.83, z0],
    b = [x1, 6.83, z0],
    d = [x1, 6.83, z1],
    e = [x0, 6.83, z1];
  for (const [l, r] of [
    [a, b],
    [b, d],
    [d, e],
    [e, a],
  ])
    tri(out, 'concrete', r, l, p, c.lightCement);
  abox(out, 'slabs', [14.8, commons - 0.25, -6.23], [25.9, commons, -2.87], c.cement);
  const entry = wallFace([23.62, -6.6], [23.62, -2.85]);
  use(out, 'timber', entry, 0.64, 2.72, commons + 0.06, commons + 2.42, -0.012, c.entry);
  if (detail >= 2)
    for (const [x, z] of [
      [-15.22, -10.63],
      [20.62, -10.76],
      [19.88, 30.24],
      [-20.3, 31],
    ]) {
      abox(out, 'slabs', [x - 0.41, roof, z - 0.49], [x + 0.43, roof + 0.61, z + 0.5], c.shelter);
      abox(
        out,
        'metal',
        [x - 0.37, roof + 0.52, z - 0.44],
        [x + 0.38, roof + 0.68, z + 0.44],
        c.darker,
      );
    }
}
function build(out, detail) {
  const writer = mapped(out);
  wings(writer, detail);
  chapel(writer, detail);
  courtyard(writer, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -7, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -7, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -7 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -7 });
export const buildMaster = buildCloseup;
