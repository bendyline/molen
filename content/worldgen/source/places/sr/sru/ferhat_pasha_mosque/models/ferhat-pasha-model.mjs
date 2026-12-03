import {
  courtyardWalls,
  openArcade,
} from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  wood: { slot: 'trim', graph: 'wood_vertical', roughness: 0.87 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const C = {
  stone: rgb('c0b49b'),
  trim: rgb('b2a280'),
  roof: rgb('747570'),
  wood: rgb('82543d'),
  stair: rgb('a8a18b'),
  glass: rgb('595248'),
};
const P = (u, v) => site.origin.map((x, i) => x + u * site.axis[i] + v * site.cross[i]);
const rect = (u0, v0, u1, v1) =>
  [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ].map((p) => P(...p));
const y = (h) => site.grade + h;
const ring = (c, r, n, a = 0) =>
  Array.from({ length: n }, (_, i) => [
    c[0] + Math.cos(a + (i * 2 * Math.PI) / n) * r,
    c[1] + Math.sin(a + (i * 2 * Math.PI) / n) * r,
  ]);
const profile = (base, layers) => layers.map(([h, r]) => [base + h, r, r]);

function dome(out, shape, grade, rise, d) {
  const { center, radius } = shape;
  const count = [2, 5, 8, 12][d],
    sides = [6, 16, 24, 32][d];
  const roof = [[grade, radius, radius]];
  for (let i = 1; i <= count; i++) {
    const a = (i * Math.PI) / (2 * count);
    const r = i === count ? 0 : Math.cos(a) * radius;
    roof.push([grade + Math.sin(a) * rise, r, r]);
  }
  lathe(out, 'roof', center, roof, sides, C.roof);
  if (d > 1) {
    lathe(
      out,
      'roof',
      center,
      profile(grade + rise, [
        [-0.11, 0.14],
        [0.12, 0.19],
        [0.31, 0.11],
        [0.66, 0],
      ]),
      8,
      C.roof,
    );
  }
}

function archWindows(out, W, base, count, d, { width = 0.92, height = 2.1 } = {}) {
  for (let i = 0; i < count; i++) {
    opening(out, W, ((i + 0.5) * W.length) / count, base, width, height, {
      head: 'pointed',
      rise: width * 0.57,
      frameWidth: d > 1 ? 0.105 : 0,
      frame: C.trim,
      glass: C.glass,
      frameDepth: 0.104,
      sill: d > 1,
      mullions: d > 1 ? 1 : 0,
      transoms: d > 2 ? 2 : 0,
    });
  }
}

function mosque(out, mesh, d) {
  extrude(mesh, 'stone', site.outline, site.foundation, y(0.21), C.stone);
  const hall = rect(-7.76, 5.21, 7.84, 16.31);
  const qibla = rect(-4.42, 15.85, 4.83, 20.68);
  extrude(mesh, 'stone', hall, y(0.18), y(11.94), C.stone, { topSlot: 'roof', topColor: C.roof });
  extrude(mesh, 'stone', qibla, y(0.18), y(7.82), C.stone, { topSlot: 'roof', topColor: C.roof });
  extrude(mesh, 'stone', rect(-7.84, 0, 7.84, 5.37), y(6.76), y(7.59), C.trim, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  const facade = wallFace(site.outline[10], site.outline[11]);
  openArcade(out, facade, {
    count: 3,
    bottom: y(0.21),
    top: y(6.79),
    spring: y(3.45),
    depth: 0.78,
    slot: 'stone',
    color: C.stone,
    steps: d > 1 ? 9 : 4,
    openRatio: 0.408,
    shallow: d === 0,
  });
  const porchSides = [wallFace(P(-7.84, 0), P(-7.76, 5.21)), wallFace(P(7.84, 5.25), P(7.84, 0))];
  for (const W of porchSides)
    openArcade(out, W, {
      count: 1,
      bottom: y(0.21),
      top: y(6.79),
      spring: y(3.52),
      depth: 0.68,
      slot: 'stone',
      color: C.stone,
      steps: d > 1 ? 8 : 3,
      openRatio: 0.35,
      shallow: d === 0,
    });
  const main = site.domes.at(-1);
  extrude(mesh, 'stone', rect(-4.39, 6.8, 4.65, 15.71), y(11.91), y(13.02), C.stone);
  extrude(mesh, 'stone', main.ring, y(12.96), y(14.35), C.trim);
  dome(out, main, y(14.34), 2.86, d);
  for (const c of site.domes.slice(0, 3)) dome(out, c, y(7.56), 1.22, d);
  if (d) {
    const entry = wallFace(P(7.84, 5.21), P(-7.76, 5.21));
    opening(out, entry, entry.length * 0.5, y(0.29), 2.08, 4.02, {
      head: 'pointed',
      rise: 1.03,
      frame: C.trim,
      frameWidth: d > 1 ? 0.23 : 0,
      glass: C.glass,
      sill: false,
    });
    for (const W of courtyardWalls(hall)) {
      if (W.normal[0] * site.cross[0] + W.normal[1] * site.cross[1] < -0.92) continue;
      archWindows(out, W, y(2.48), 3, d);
      archWindows(out, W, y(7.43), 3, d, { width: 0.72, height: 1.6 });
      if (d > 1) fbox(out, 'trim', W, 0, W.length, y(11.37), y(11.69), -0.02, 0.13, C.trim);
    }
    for (const W of courtyardWalls(qibla))
      archWindows(out, W, y(2.52), Math.max(1, Math.round(W.length / 3.4)), d, {
        width: 0.79,
        height: 1.7,
      });
  }
}

function minaret(out, mesh, d) {
  const center = site.minaret;
  const foot = d ? site.outline.slice(12, 33) : rect(-10.79, 5.2, -7.7, 9.48);
  extrude(mesh, 'stone', foot, y(0.19), y(5.26), C.stone);
  const n = [8, 12, 18, 24][d];
  const stair = [
    [4.94, 1.8],
    [6.31, 1.75],
    [9.38, 1.21],
    [27.84, 1.04],
    [28.41, 1.16],
  ];
  const crown = [
    [28.38, 1.16],
    [29.32, 1.51],
    [29.89, 1.84],
    [30.71, 1.83],
    [30.92, 1.71],
  ];
  lathe(out, 'stone', center, profile(site.grade, stair), n, C.stone, { capTop: false });
  lathe(out, 'trim', center, profile(site.grade, crown), n, C.trim);
  lathe(
    out,
    'stone',
    center,
    profile(site.grade, [
      [30.61, 0.78],
      [35.34, 0.72],
    ]),
    n,
    C.stone,
  );
  lathe(
    out,
    'roof',
    center,
    profile(site.grade, [
      [35.21, 0.77],
      [36.09, 0.59],
      [40.23, 0.12],
      [40.82, 0],
    ]),
    n,
    C.roof,
  );
  if (d > 1) {
    const W = facade(
      center.map((x, i) => x - site.cross[i] * 0.73),
      site.axis.map((n) => -n),
    );
    opening(out, W, 0, y(31.03), 0.38, 1.71, {
      head: 'round',
      frameWidth: 0.055,
      frame: C.trim,
      glass: C.glass,
      sill: false,
    });
  }
}

function tombs(out, mesh, d) {
  for (const [i, t] of site.grounds.slice(1).entries()) {
    const G = t.grade,
      radius = t.radius,
      h = [4.62, 4.98, 5.31][i];
    const plinth = d ? t.ring : t.ring.filter((_, j) => j % 2 === 0);
    extrude(mesh, 'stone', plinth, G - 0.54, G + 0.34, C.trim);
    const sides = i === 2 ? 8 : 6;
    const base = ring(t.center, radius, sides, Math.PI / 12);
    extrude(mesh, 'stone', base, G + 0.31, G + h, C.stone);
    dome(out, { center: t.center, radius: radius * 1.016 }, G + h - 0.04, radius * 0.62, d);
    if (d)
      for (const W of courtyardWalls(base)) {
        archWindows(out, W, G + 1.07, 1, d, { width: 0.69, height: 1.61 });
        if (d > 1)
          fbox(
            out,
            'trim',
            W,
            0.05,
            W.length - 0.05,
            G + h - 0.45,
            G + h - 0.25,
            -0.025,
            0.1,
            C.trim,
          );
      }
  }
}

function fountain(out, mesh, d) {
  const { ring: plinth, center, grade: G, radius } = site.grounds[0];
  const paving = d ? plinth : plinth.filter((_, i) => i % 2 === 0);
  extrude(mesh, 'trim', paving, G - 0.43, G + 0.29, C.stair);
  const walls = courtyardWalls(ring(center, radius * 0.87, 8));
  const crown = G + 4.91;
  for (const W of walls) {
    openArcade(out, W, {
      count: 1,
      bottom: G + 0.29,
      top: crown,
      spring: G + 3.48,
      depth: 0.19,
      slot: 'wood',
      color: C.wood,
      steps: d > 1 ? 7 : 3,
      openRatio: 0.418,
      shallow: d === 0,
    });
  }
  const eaves = ring(center, radius * 0.92, 8);
  extrude(mesh, 'wood', eaves, crown - 0.01, crown + 0.26, C.wood);
  dome(out, { center, radius: radius * 0.91 }, crown + 0.24, 1.29, d);
  const r = radius * 0.45;
  lathe(
    out,
    'trim',
    center,
    [
      [G + 0.23, r, r],
      [G + 0.84, r, r],
      [G + 1.14, r * 1.07, r * 1.07],
    ],
    d < 2 ? 8 : 16,
    C.trim,
  );
  if (d > 1) {
    const posts = ring(center, r * 0.86, 8);
    for (const c of posts)
      lathe(
        out,
        'roof',
        c,
        [
          [G + 1.06, 0.044, 0.044],
          [G + 2.39, 0.044, 0.044],
        ],
        6,
        C.roof,
      );
    for (const W of courtyardWalls(posts)) {
      const p = W.P;
      quad4(
        out,
        'roof',
        p(0, G + 2.364),
        p(W.length, G + 2.364),
        p(W.length, G + 2.395),
        p(0, G + 2.395),
        C.roof,
      );
    }
  }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  mosque(out, mesh, d);
  minaret(out, mesh, d);
  tombs(out, mesh, d);
  fountain(out, mesh, d);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
