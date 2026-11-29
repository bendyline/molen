import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { cleanRing } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.87 },
  trim: { slot: 'trim', graph: 'stone_marble', roughness: 0.9 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.62 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};
const C = {
  base: rgb('aca89b'),
  marble: rgb('e1ded0'),
  face: rgb('d8d6cc'),
  trim: rgb('ebe6d9'),
  edge: rgb('c4c0b3'),
  gold: rgb('d4a33c'),
  deepGold: rgb('b47b2d'),
  brightGold: rgb('e1b651'),
  metal: rgb('696b66'),
  glass: rgb('5c625a'),
};
const { grade: G, measurements: dimensions } = site;
const F = facade(site.frame.origin, site.frame.axis);
const P = (u, y, d) => F.P(u, G + y, d);
const xz = ([x, , z]) => [x, z];
const square = (w, y) =>
  [
    [-w, -w],
    [-w, w],
    [w, w],
    [w, -w],
  ].map(([u, d]) => P(u, y, d));

function courses(out, slot, profiles, colors) {
  const levels = profiles.map(([y, w]) => square(w, y));
  for (const [j, bottom] of levels.slice(0, -1).entries()) {
    const top = levels[j + 1],
      color = colors[j % colors.length];
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      quad4(out, slot, bottom[i], bottom[k], top[k], top[i], color);
    }
  }
}
function cap(out, slot, w, h, color) {
  quad4(out, slot, ...square(w, h), color);
}

function plaza(out, level) {
  const foundation = level === 0 ? cleanRing(site.outline) : site.outline;
  extrude(out, 'base', foundation, site.foundation, G + 0.29, C.base, {
    top: true,
    bottom: level > 0,
  });
  extrude(out, 'marble', site.podium, G + 0.29, G + site.podiumTop, C.face, {
    topSlot: 'trim',
    topColor: C.trim,
  });
  for (const shape of site.wingShapes) {
    extrude(out, 'marble', shape.ring, G + 0.29, G + site.podiumTop, C.face, {
      topSlot: 'trim',
      topColor: C.trim,
    });
    if (level > 0)
      extrude(out, 'trim', shape.ring, G + site.podiumTop, G + site.podiumTop + 0.47, C.trim);
  }
  for (const s of site.stairs) {
    for (const step of s.tiers[level]) {
      for (const [ring, ...holes] of step.polygons) {
        if (ring.length < 3) continue;
        extrude(out, 'trim', ring, G + 0.29, G + step.height, C.trim, { holes });
      }
    }
  }
  if (level === 0) return;
  for (const { ring } of site.balustrades) {
    extrude(out, 'trim', ring, G + site.podiumTop - 0.77, G + site.podiumTop + 0.91, C.trim);
  }
  if (level < 2) return;
  const deck = G + site.podiumTop + 0.015;
  const rails = [
    [-27.3, -27.3],
    [-27.3, 27.3],
    [27.3, 27.3],
    [27.3, -27.3],
  ];
  for (const [i, a] of rails.entries()) {
    const b = rails[(i + 1) % rails.length];
    const W = wallFace(xz(P(a[0], 0, a[1])), xz(P(b[0], 0, b[1])));
    // Keep the four main approaches to the basin open.
    for (const [from, to] of [
      [0, 13.46],
      [W.length - 13.46, W.length],
    ]) {
      beam(out, 'base', W.P(from, deck, 0), W.P(to, deck, 0), 0.13, 0.13, C.edge);
    }
  }
}

function basin(out, level) {
  const rim = dimensions.lowerDeckWidth / 2;
  const top = dimensions.lowerDeckHeight;
  const cup = [
    [site.podiumTop, 11.51],
    [site.podiumTop + 0.63, 11.91],
    [8.05, 13.08],
    [10.7, 15.53],
    [13.15, 18.12],
    [15.12, 20.51],
    [16.43, rim - 0.2],
    [16.64, rim],
    [top, rim],
  ];
  const profiles = level === 0 ? cup.filter((_, i) => [0, 2, 5, 7, 8].includes(i)) : cup;
  courses(out, 'marble', profiles, [C.face, C.marble, C.marble]);
  cap(out, 'trim', rim, top, C.trim);
  const plinth = [
    [top, 5.38],
    [top + 0.19, 5.38],
    [top + 0.68, 4.66],
    [top + 1.26, 4.56],
  ];
  courses(out, 'trim', plinth, [C.trim, C.marble]);
  if (level === 0) return;
  const accessSquare = square(11.625, 0);
  for (const [i, a] of accessSquare.entries()) {
    const w = wallFace(xz(a), xz(accessSquare[(i + 1) % 4]));
    const mid = w.length / 2;
    opening(out, w, mid, G + site.podiumTop + 0.04, 3.67, 1.92, {
      frameWidth: level > 1 ? 0.16 : 0.083,
      frameDepth: 0.205,
      frameSlot: 'trim',
      frame: C.trim,
      glass: C.glass,
      glassSlot: 'glass',
      sill: false,
      mullions: level > 1 ? 2 : 0,
    });
  }
}

function tower(out, level) {
  const lower = dimensions.lowerDeckHeight;
  const shaft = [
    [lower + 1.14, 4.44],
    [lower + 28, 4.18],
    [lower + 57, 3.9],
    [lower + 77, 3.57],
    [108.45, 3.13],
  ];
  courses(out, 'marble', level === 0 ? [shaft[0], shaft[2], shaft[4]] : shaft, [
    C.marble,
    C.face,
    C.marble,
  ]);
  const deck = dimensions.upperDeckHeight;
  const crown = [
    [108.42, 3.12],
    [109.67, 3.46],
    [112.07, 4.94],
    [113.45, 5.52],
    [113.62, 6.07],
    [114.06, 6.07],
    [114.64, 5.62],
    [deck, dimensions.upperDeckWidth / 2],
  ];
  courses(out, 'trim', crown, [C.marble, C.edge, C.marble, C.trim]);
  cap(out, 'trim', dimensions.upperDeckWidth / 2, deck, C.trim);
  const platform = square(dimensions.upperDeckWidth / 2, 0);
  const core = square(2.81, 0).map(xz);
  extrude(out, 'marble', core, G + deck, G + 117.54, C.face);
  for (const [i, a] of platform.entries()) {
    const w = wallFace(xz(a), xz(platform[(i + 1) % 4]));
    const b = (slot, u, v, y, h, d, f, color) =>
      fbox(out, slot, w, u, v, G + y, G + h, d, f, color);
    b('trim', -0.071, w.length + 0.071, deck - 0.09, deck + 0.44, -0.13, 0.084, C.trim);
    for (const u of [0.34, w.length * 0.5, w.length - 0.34]) {
      b('marble', u - 0.18, u + 0.18, deck + 0.39, 117.68, -0.36, -0.08, C.marble);
    }
    if (level > 0) {
      b('metal', 0.13, w.length - 0.13, deck + 0.58, deck + 0.655, -0.068, 0.013, C.metal);
      const count = level > 1 ? 12 : 5;
      for (let k = 0; k <= count; k++) {
        const u = 0.22 + ((w.length - 0.44) * k) / count;
        b('metal', u - 0.035, u + 0.035, deck + 0.43, deck + 0.63, -0.065, 0.015, C.metal);
      }
    }
  }
  courses(
    out,
    'trim',
    [
      [117.36, 5.67],
      [117.47, 6.04],
      [117.75, 6.04],
      [118, 5.55],
    ],
    [C.trim, C.edge, C.marble],
  );
  cap(out, 'marble', 5.55, 118, C.marble);
}

function flame(out, level) {
  const base = dimensions.overallHeight - dimensions.flameHeight;
  const projected = site.flameOutline.map((p) =>
    [F.along, F.normal].map(
      (axis) => (p[0] - F.origin[0]) * axis[0] + (p[1] - F.origin[1]) * axis[1],
    ),
  );
  const bounds = [0, 1].map((i) => {
    const values = projected.map((p) => p[i]);
    return [Math.min(...values), Math.max(...values)];
  });
  const [x, z] = bounds.map(([a, b]) => (a + b) * 0.5);
  const [scaleX, scaleZ] = bounds.map(([a, b], i) => (b - a) / (i === 0 ? 7.55 : 6.56));
  const Q = (u, y, d) => P(x + u * scaleX, y, z + d * scaleZ);
  const profile = [
    [0, 2.85, 2.73, -0.16, 0.13],
    [0.53, 3.37, 2.91, -0.18, 0.22],
    [1.95, 3.59, 2.96, -0.12, 0.11],
    [3.65, 3.39, 2.72, 0.04, -0.05],
    [5.36, 2.82, 2.32, -0.27, 0.05],
    [7.24, 2.31, 1.98, -0.47, -0.2],
    [8.97, 1.81, 1.55, -0.32, -0.34],
    [10.54, 1.45, 1.14, -0.09, -0.38],
    [11.91, 0.94, 0.75, 0.38, -0.26],
    [12.84, 0.64, 0.41, 0.64, -0.08],
    [13.56, 0.35, 0.22, 0.77, 0.08],
  ];
  const n = [9, 14, 22, 30][level];
  const use = level === 0 ? profile.filter((_, i) => [0, 2, 4, 6, 8, 10].includes(i)) : profile;
  const rings = use.map(([y, rx, rz, dx, dz]) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      const phase = a + y * 0.127;
      const rib = 1 + 0.13 * Math.sin(4 * a - y * 0.28) + 0.07 * Math.cos(7 * a - y * 0.36);
      return Q(dx + rx * rib * Math.cos(phase), base + y, dz + rz * rib * Math.sin(phase));
    }),
  );
  for (const [j, a] of rings.slice(0, -1).entries()) {
    const b = rings[j + 1];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      const color =
        (i + Math.floor(j * 0.65)) % 5 === 1
          ? C.deepGold
          : (i + j) % 6 === 0
            ? C.brightGold
            : C.gold;
      // A warped ring panel has independent triangle normals at the folded surface.
      tri(out, 'gold', a[i], b[i], b[k], color);
      tri(out, 'gold', a[i], b[k], a[k], color);
    }
  }
  const top = rings.at(-1),
    tip = Q(0.89, dimensions.overallHeight, 0.21);
  for (let i = 0; i < n; i++) tri(out, 'gold', top[i], tip, top[(i + 1) % n], C.brightGold);
  if (level < 2) return;
  // The lower tongues curl away from the broad foot of the central flame.
  const tongues = [
    [
      [-2.36, 1.71, 0.97],
      [-3.47, 4.19, 1.2],
      [-2.68, 6.39, 0.85],
      [-1.96, 7.58, 0.17],
    ],
    [
      [2.19, 1.86, 0.96],
      [3.46, 3.7, 0.81],
      [2.9, 6.06, 1.31],
      [2.1, 7.13, 1.5],
    ],
    [
      [0.91, 1.61, -2.36],
      [0.71, 3.5, -3.07],
      [0.1, 5.68, -2.52],
      [-0.72, 7.04, -2.01],
    ],
  ];
  for (const path of tongues) {
    const points = path.map(([u, y, d]) => Q(u, base + y, d));
    const widths = [0.98, 0.75, 0.36];
    for (let i = 0; i + 1 < points.length; i++)
      beam(out, 'gold', points[i], points[i + 1], widths[i], widths[i] * 0.81, C.gold);
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  plaza(out, level);
  basin(out, level);
  tower(out, level);
  flame(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
