import {
  courtyardWalls,
  openArcade,
} from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.77 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
};
const brick = rgb('b49971');
const oldBrick = rgb('997e60');
const trim = rgb('c0ad8a');
const roof = rgb('976e53');
const weatheredRoof = rgb('8b6e5a');
const daylight = rgb('655b4b');
const crossMetal = rgb('77786d');
const y = (h) => h + site.grade;
const P = (u, v) => site.origin.map((x, i) => x + u * site.axis[i] + v * site.cross[i]);
const face = (u0, v0, u1, v1) => wallFace(P(u0, v0), P(u1, v1));
const ref = 'palette:#ffffff';

function pane(out, W, u, base, width, height, d, glass = daylight) {
  opening(out, W, u, y(base), width, height, {
    head: 'round',
    glass,
    frame: trim,
    frameWidth: d > 1 ? 0.11 : 0,
    frameDepth: 0.12,
    mullions: d > 1 ? 2 : 0,
    transoms: d === 3 ? 3 : 0,
    sill: d > 1,
  });
}

function bays(out, W, count, base, w, h, d, pilasters = false) {
  for (let i = 0; i < count; i++) {
    const u = ((i + 0.5) * W.length) / count;
    pane(out, W, u, base, w, h, d);
    if (d > 1 && pilasters) {
      for (const delta of [-1, 1])
        fbox(
          out,
          'brick',
          W,
          u + delta * w * 0.82 - 0.14,
          u + delta * w * 0.82 + 0.14,
          y(base - 0.88),
          y(base + h + 0.22),
          -0.02,
          0.19,
          oldBrick,
        );
    }
  }
}

function masonryAndRoofs(out, mesh, d) {
  const walls = courtyardWalls(site.outline);
  const roofBase = 8.85;
  for (const W of walls) {
    const front = W.normal[0] * site.axis[0] + W.normal[1] * site.axis[1] < -0.975 && W.length > 17;
    if (front) continue;
    quad4(
      out,
      'brick',
      W.P(0, site.foundation),
      W.P(W.length, site.foundation),
      W.P(W.length, y(roofBase)),
      W.P(0, y(roofBase)),
      brick,
    );
    if (d && W.length > 9) {
      const count = Math.max(1, Math.round(W.length / 5.8));
      bays(out, W, count, 3.36, 1.42, 3.06, d, true);
      if (d > 1) fbox(out, 'brick', W, 0, W.length, y(8.32), y(8.56), -0.03, 0.12, oldBrick);
    }
  }
  const west = wallFace(site.outline[0], site.outline[31]);
  const portalStart = 19.15,
    portalEnd = 32.0;
  for (const [start, end] of [
    [0, portalStart],
    [portalEnd, west.length],
  ])
    fbox(out, 'brick', west, start, end, site.foundation, y(roofBase), -0.79, 0, brick);
  openArcade(out, west, {
    count: 1,
    start: portalStart,
    end: portalEnd,
    bottom: y(0.19),
    top: y(roofBase),
    spring: y(3.17),
    depth: 1.04,
    slot: 'brick',
    color: brick,
    steps: d > 1 ? 10 : 4,
    openRatio: 0.212,
  });
  if (d) {
    for (const u of [3.45, 7.0, 10.55, 15.1, 35.8, 39.45])
      pane(out, west, u, 2.07, 1.55, 3.61, d, rgb('403831'));
    fbox(
      out,
      'brick',
      west,
      portalStart + 2.9,
      portalEnd - 2.9,
      site.foundation,
      y(0.19),
      -3.8,
      0.32,
      oldBrick,
    );
    // Interior screen in the deep narthex keeps the entry recess readable.
    fbox(
      out,
      'brick',
      west,
      portalStart - 0.22,
      portalEnd + 0.22,
      y(0.05),
      y(7.1),
      -3.62,
      -3.39,
      oldBrick,
    );
    const inner = facade(P(3.36, 14.05), site.cross);
    opening(out, inner, 0, y(0.15), 2.44, 4.31, {
      head: 'round',
      glass: rgb('433830'),
      frame: trim,
      frameWidth: 0.12,
      sill: false,
    });
  }
  if (
    !mesh.addCap(
      'roof',
      ref,
      site.outline,
      [],
      () => y(roofBase),
      [0, 1, 0],
      (p) => p,
      weatheredRoof,
    )
  )
    throw Error('Classe basilica roof base could not be triangulated');
  // Low narthex spans the approaches to the raised nave and the side ranges.
  gableRoof(out, 'roof', P(4.5, -11.65), P(4.5, 30.37), 8.96, y(8.83), y(10.48), roof, {
    overhang: 0.27,
    endSlot: 'brick',
    endColor: brick,
  });
  for (const [outer, inner] of [
    [-1.71, 6.56],
    [30.2, 21.57],
  ]) {
    const panel = [P(9.04, outer), P(64.01, outer), P(62.25, inner), P(9.04, inner)];
    const height = ([x, z]) => {
      const v = site.cross[0] * (x - site.origin[0]) + site.cross[1] * (z - site.origin[1]);
      return y(8.91 + (3.39 * (v - outer)) / (inner - outer));
    };
    if (!mesh.addCap('roof', ref, panel, [], height, [0, 1, 0], (p) => p, roof))
      throw Error('Classe aisle roof is degenerate');
    for (const [a, b] of [
      [panel[0], panel[3]],
      [panel[1], panel[2]],
    ]) {
      const W = wallFace(a, b);
      quad4(
        out,
        'brick',
        W.P(0, y(8.84)),
        W.P(W.length, y(8.84)),
        [b[0], height(b), b[1]],
        [a[0], height(a), a[1]],
        brick,
      );
    }
  }
  extrude(mesh, 'brick', site.nave, y(8.79), y(17.73), brick, { top: false });
  gableRoof(out, 'roof', P(8.86, 14.065), P(62.24, 14.065), 15.09, y(17.72), y(21.82), roof, {
    overhang: 0.28,
    endSlot: 'brick',
    endColor: brick,
  });
  const porch = face(8.86, 6.52, 8.86, 21.61);
  if (d) {
    for (const u of [5.31, 7.55, 9.79]) pane(out, porch, u, 11.27, 1.54, 4.12, d);
    for (const W of [face(8.86, 21.61, 62.24, 21.61), face(62.24, 6.52, 8.86, 6.52)])
      bays(out, W, 12, 13.34, 1.53, 3.15, d, true);
    fbox(out, 'metal', porch, 7.47, 7.63, y(21.39), y(23.03), -0.19, 0.12, crossMetal);
    fbox(out, 'metal', porch, 7.03, 8.06, y(22.37), y(22.53), -0.19, 0.12, crossMetal);
  }
  const apse = site.outline.slice(16, 22);
  extrude(mesh, 'brick', apse, y(8.5), y(13.4), brick, { top: false });
  const height = ([x, z]) => {
    const u = site.axis[0] * (x - site.origin[0]) + site.axis[1] * (z - site.origin[1]);
    return y(13.38 + Math.max(0, 65.7 - u) * 0.86);
  };
  if (!mesh.addCap('roof', ref, apse, [], height, [0, 1, 0], (p) => p, roof))
    throw Error('Classe apse roof is degenerate');
  for (const W of courtyardWalls(apse)) {
    const a = W.origin;
    const b = W.P(W.length, 0).filter((_, i) => i !== 1);
    quad4(
      out,
      'brick',
      W.P(0, y(13.31)),
      W.P(W.length, y(13.31)),
      [b[0], height(b), b[1]],
      [a[0], height(a), a[1]],
      brick,
    );
  }
  if (d)
    for (const W of courtyardWalls(apse)) {
      if (W.length > 2.53) pane(out, W, W.length * 0.5, 5.89, 1.1, 5.36, d);
    }
}

function campanile(out, mesh, d) {
  const center = site.towerCenter;
  const towerTop = 36.53;
  const angle = Math.atan2(site.axis[1], site.axis[0]);
  const sides = [12, 16, 24, 36][d];
  extrude(mesh, 'brick', site.campanile, site.foundation, y(5.34), oldBrick, {
    topSlot: 'roof',
    topColor: weatheredRoof,
  });
  const shaft = [
    [3.4, 4.97],
    [6.72, 4.94],
    [16.3, 4.84],
    [25.71, 4.8],
    [34.88, 4.75],
    [36.56, 4.75],
  ];
  lathe(
    out,
    'brick',
    center,
    shaft.map(([h, r]) => [y(h), r, r]),
    sides,
    brick,
    { rotation: angle, capTop: false },
  );
  lathe(
    out,
    'roof',
    center,
    [
      [y(towerTop), 5],
      [y(36.84), 5],
      [y(37.61), 3.22],
      [y(38.28), 0, 0],
    ].map(([h, r]) => [h, r, r]),
    sides,
    roof,
    { rotation: angle },
  );
  if (d) {
    for (const h of [6.65, 12.28, 21.91, 28.03, 33.59, 35.63]) {
      lathe(
        out,
        'brick',
        center,
        [
          [y(h), 4.78, 4.78],
          [y(h + 0.08), 4.99, 4.99],
          [y(h + 0.29), 4.96, 4.96],
          [y(h + 0.33), 4.76, 4.76],
        ],
        sides,
        oldBrick,
        { rotation: angle, capTop: false },
      );
    }
    for (let k = 0; k < 8; k++) {
      const theta = angle + (Math.PI * (k + 0.4)) / 4;
      const normal = [Math.cos(theta), Math.sin(theta)];
      const W = facade(
        center.map((x, i) => x + normal[i] * 4.9),
        [normal[1], -normal[0]],
      );
      pane(out, W, 0, 13.61, 1.24, 2.78, d, rgb('4d4035'));
      pane(out, W, 0, 18.4, 1.32, 2.94, d, rgb('4d4035'));
      for (const u of [-0.51, 0.51]) pane(out, W, u, 23.17, 0.71, 2.72, d, rgb('4d4035'));
      for (const u of [-0.83, 0, 0.83]) pane(out, W, u, 29.08, 0.64, 2.38, d, rgb('4d4035'));
    }
  }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  masonryAndRoofs(out, mesh, d);
  campanile(out, mesh, d);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
