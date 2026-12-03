import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { passageRoof } from '../../../../../structure-catalog/suomenlinna-passage.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  footing: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  iron: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.85 },
  pavement: { slot: 'foundation', graph: 'gravel', roughness: 0.97 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.51 },
};
const C = {
  plaster: rgb('c7867b'),
  trim: rgb('cfc0ad'),
  footing: rgb('8f8780'),
  iron: rgb('565354'),
  seam: rgb('636061'),
  glass: rgb('5f6666'),
  vault: rgb('b3a597'),
  floor: rgb('8a7c70'),
  clock: rgb('ddd2ba'),
};
const G = site.grade;
const { outline, passage, roofY, ridgeY, towerY } = site;
const F = facade(site.frame.origin, site.frame.axis);
const xz = ([x, , z]) => [x, z];
const ring = outwardRing(outline);
const shell = [6, 10, 14, 20];

function structure(out, level) {
  for (const [walls, ...holes] of site.openingWalls) {
    extrude(out, 'footing', walls, site.foundation, G + 0.24, C.footing, { holes, top: false });
    extrude(out, 'plaster', walls, G + 0.24, G + passage.header, C.plaster, { holes, top: false });
  }
  const top = G + passage.header;
  extrude(out, 'plaster', ring, top, roofY, C.plaster, { top: false });
  const ends = passageRoof(out, F, passage, G, shell[level], {
    wall: 'plaster',
    vault: 'trim',
    wallColor: C.plaster,
    vaultColor: C.vault,
  });
  const d = passage.width / 2;
  const floor = ([u, side], offset = 0) => F.P(u, passage.floorEnds[side] + offset, d);
  const [L, R] = ends(0);
  quad4(
    out,
    'pavement',
    F.P(L - 0.085, passage.floorEnds[0], -d),
    floor([L - 0.085, 0]),
    floor([R + 0.085, 1]),
    F.P(R + 0.085, passage.floorEnds[1], -d),
    C.floor,
  );
  if (level >= 2)
    for (const lateral of [-0.89, 0.89]) {
      const A = F.P(L, passage.floorEnds[0] + 0.011, lateral);
      const B = F.P(R, passage.floorEnds[1] + 0.011, lateral);
      beam(out, 'footing', A, B, 0.1, 0.033, C.footing);
    }
  ribbon(out, 'trim', ring, roofY - 0.58, roofY - 0.43, C.trim, { offset: 0.105, inset: 0.02 });
  ribbon(out, 'trim', ring, roofY - 0.28, roofY - 0.12, C.trim, { offset: 0.12, inset: 0.02 });
  ribbon(out, 'iron', ring, roofY - 0.075, roofY + 0.057, C.iron, { offset: 0.13, inset: 0.02 });
}

function sash(out, F, u, low, level) {
  const w = 1.32,
    h = 2.94;
  if (level === 0) {
    quad4(
      out,
      'glass',
      F.P(u - w * 0.5, low, 0.035),
      F.P(u + w * 0.5, low, 0.035),
      F.P(u + w * 0.5, low + h, 0.035),
      F.P(u - w * 0.5, low + h, 0.035),
      C.glass,
    );
    return;
  }
  if (level === 1) {
    const R = w * 0.5,
      spring = low + h - R;
    const arc = roundArch(R, 5);
    fan(
      out,
      'glass',
      [
        F.P(u - R, low, 0.035),
        F.P(u + R, low, 0.035),
        ...arc
          .slice()
          .reverse()
          .map(([x, y]) => F.P(u + x, spring + y, 0.035)),
      ],
      C.glass,
    );
    for (let i = 0; i + 1 < arc.length; i++) {
      const [a, b] = arc[i],
        [c, d] = arc[i + 1];
      const P = (x, y, s) => F.P(u + x * s, spring + y * s, 0.07);
      quad4(out, 'trim', P(a, b, 1), P(c, d, 1), P(c, d, 1.26), P(a, b, 1.26), C.trim);
    }
    return;
  }
  opening(out, F, u, low, w, h, {
    head: 'round',
    d: 0.045,
    glass: C.glass,
    frame: C.trim,
    frameWidth: 0.1,
    frameDepth: 0.105,
    mullions: level >= 2 ? 1 : 0,
    transoms: level >= 2 ? 3 : 0,
    sill: false,
  });
  const r = w / 2;
  fbox(out, 'trim', F, u - r - 0.13, u + r + 0.13, low - 0.075, low + 0.027, 0.005, 0.17, C.trim);
  if (level < 2) return;
  const arch = roundArch(r, level === 3 ? 11 : 7);
  for (let j = 0; j + 1 < arch.length; j++) {
    const [a, b] = arch[j],
      [c, d] = arch[j + 1];
    const P = (x, y, s) => F.P(u + x * s, low + h - r + y * s, 0.127);
    quad4(
      out,
      'trim',
      P(a + 0.012, b, 1.08),
      P(c - 0.012, d, 1.08),
      P(c - 0.012, d, 1.42),
      P(a + 0.012, b, 1.42),
      C.trim,
    );
  }
}

function facades(out, level) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      wall = wallFace(a, b);
    if (wall.length < 4.1) continue;
    const x = (a[0] + b[0]) * 0.5 - F.origin[0],
      z = (a[1] + b[1]) * 0.5 - F.origin[1];
    const side = x * F.along[0] + z * F.along[1];
    const bank = Math.abs(wall.along[0] * F.normal[0] + wall.along[1] * F.normal[1]) > 0.92;
    if (bank && wall.length > 8) {
      const n = Math.max(2, Math.round(wall.length / 4.1));
      for (let j = 0; j < n; j++) {
        const u = (wall.length * (j + 0.5)) / n;
        const [X, , Z] = wall.P(u, 0);
        if (Math.abs((X - F.origin[0]) * F.normal[0] + (Z - F.origin[1]) * F.normal[1]) < 3.53)
          continue;
        sash(out, wall, u, G + 0.87 + (side < 0 ? 0.19 : 0), level);
      }
    } else if (level >= 1) {
      const offset = Math.min(0.8, wall.length / 5);
      for (const j of [offset, wall.length - offset])
        fbox(out, 'trim', wall, j - 0.2, j + 0.2, G + 0.45, roofY - 0.19, 0.001, 0.13, C.trim);
    }
    if (level >= 2 && wall.length > 15)
      for (const u of [1.12, wall.length - 1.12])
        beam(
          out,
          'iron',
          wall.P(u, G + 0.23, 0.125),
          wall.P(u, roofY - 0.15, 0.125),
          0.07,
          0.07,
          C.seam,
        );
  }
}

function roof(out, level) {
  const coordinate = (p, axis) => (p[0] - F.origin[0]) * axis[0] + (p[1] - F.origin[1]) * axis[1];
  const height = (p) =>
    roofY + (ridgeY - roofY) * Math.max(0, 1 - Math.abs(coordinate(p, F.along)) / 9.71);
  for (const [panel, ...holes] of site.roofPanels) {
    if (!out.addCap('iron', surfaces.iron.graph, panel, holes, height, [0, 1, 0], (p) => p, C.iron))
      throw new Error('Jetty Barracks roof could not be triangulated');
    const edge = outwardRing(panel);
    for (const [i, a] of edge.entries()) {
      const b = edge[(i + 1) % edge.length];
      const A = height(a),
        B = height(b);
      if (Math.abs(A - ridgeY) < 0.004 && Math.abs(B - ridgeY) < 0.004) continue;
      const p = [a[0], roofY, a[1]],
        q = [b[0], roofY, b[1]];
      const s = [b[0], B, b[1]],
        t = [a[0], A, a[1]];
      if (A === roofY) tri(out, 'plaster', p, q, s, C.plaster);
      else if (B === roofY) tri(out, 'plaster', p, q, t, C.plaster);
      else quad4(out, 'plaster', p, q, s, t, C.plaster);
    }
  }
  if (level >= 2) {
    const n = level === 3 ? 78 : 40;
    for (let i = 0; i < n; i++) {
      const d = 56 * ((2 * i) / (n - 1) - 1);
      for (const side of [-1, 1])
        beam(
          out,
          'iron',
          F.P(0, ridgeY + 0.027, d),
          F.P(side * 9.37, roofY + 0.122, d),
          0.028,
          0.027,
          C.seam,
        );
    }
    for (const d of [-52, -35, -20, -10.6, 9.6, 21.5, 38, 53.5]) {
      const h = ridgeY + 1.18;
      fbox(out, 'plaster', F, -0.37, 0.37, ridgeY - 0.47, h, d - 0.43, d + 0.43, C.plaster);
      fbox(out, 'footing', F, -0.48, 0.48, h - 0.16, h + 0.065, d - 0.52, d + 0.52, C.footing);
    }
  }
}

function clockFace(out, wall, level) {
  const u = wall.length / 2,
    y = ridgeY + 1.12;
  const dial = (x, v, d) => wall.P(u + x, y + v, d);
  const disk = (r, d, tint) => {
    const n = [10, 14, 20, 28][level];
    fan(
      out,
      'trim',
      Array.from({ length: n }, (_, i) =>
        dial(r * Math.cos((2 * Math.PI * i) / n), r * Math.sin((2 * Math.PI * i) / n), d),
      ),
      tint,
    );
  };
  disk(0.625, 0.054, C.footing);
  disk(0.532, 0.101, C.clock);
  beam(out, 'iron', dial(0, 0, 0.134), dial(-0.12, 0.267, 0.134), 0.042, 0.034, C.iron);
  beam(out, 'iron', dial(0, 0, 0.136), dial(0.282, -0.18, 0.136), 0.032, 0.034, C.iron);
  if (level >= 2)
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * i) / 6;
      beam(
        out,
        'iron',
        dial(0.395 * Math.cos(a), 0.395 * Math.sin(a), 0.131),
        dial(0.462 * Math.cos(a), 0.462 * Math.sin(a), 0.131),
        0.026,
        0.02,
        C.iron,
      );
    }
}

function clockTower(out, level) {
  const rake = [
    [-2.15, -2.13],
    [-2.15, 2.13],
    [2.15, 2.13],
    [2.15, -2.13],
  ].map(([u, d]) => xz(F.P(u, 0, d)));
  const shaft = outwardRing(rake),
    deck = towerY - 2.85;
  extrude(out, 'plaster', shaft, ridgeY - 0.71, deck, C.plaster);
  ribbon(out, 'trim', shaft, deck - 0.82, deck - 0.65, C.trim, { offset: 0.11, inset: 0.02 });
  ribbon(out, 'trim', shaft, deck - 0.37, deck - 0.12, C.trim, { offset: 0.16, inset: 0.02 });
  const glass = [
    [1.021, 1.021],
    [1.021, -1.021],
    [-1.021, -1.021],
    [-1.021, 1.021],
  ].map(([u, d]) => xz(F.P(u, 0, d)));
  extrude(out, 'glass', glass, deck + 0.04, deck + 1.73, C.glass);
  const corners = outwardRing(glass);
  for (const [i, a] of corners.entries()) {
    const b = corners[(i + 1) % 4],
      W = wallFace(a, b);
    for (const u of [0, W.length * 0.5, W.length])
      fbox(out, 'iron', W, u - 0.036, u + 0.036, deck + 0.025, deck + 1.78, -0.041, 0.044, C.seam);
    if (level >= 2)
      fbox(out, 'iron', W, 0, W.length, deck + 0.53, deck + 0.571, 0.003, 0.048, C.seam);
    const A = F.P(0, towerY - 0.42, 0);
    tri(out, 'iron', [a[0], deck + 1.73, a[1]], [b[0], deck + 1.73, b[1]], A, C.iron);
  }
  lathe(
    out,
    'iron',
    F.origin,
    [
      [towerY - 0.44, 0.17, 0.17],
      [towerY - 0.31, 0.22, 0.22],
      [towerY - 0.17, 0.16, 0.16],
      [towerY, 0, 0],
    ],
    8,
    C.iron,
  );
  for (const [i, a] of shaft.entries()) {
    const W = wallFace(a, shaft[(i + 1) % 4]);
    if (Math.abs(W.normal[0] * F.along[0] + W.normal[1] * F.along[1]) > 0.9) {
      clockFace(out, W, level);
      if (level >= 1)
        for (const u of [0.76, W.length - 0.76])
          opening(out, W, u, ridgeY + 0.78, 0.39, 0.66, {
            glass: C.glass,
            frameSlot: 'trim',
            frame: C.trim,
            frameWidth: 0.061,
            frameDepth: 0.09,
          });
    }
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  structure(out, level);
  facades(out, level);
  roof(out, level);
  clockTower(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
