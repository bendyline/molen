import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  foundation: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.93 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.89 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
};

const {
  axis,
  front,
  shape: { tower, passage },
} = site;
const { outsideLeft, outsideRight, insideLeft, insideRight } = tower;
const shell = [insideLeft, insideRight, outsideRight, outsideLeft];
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const span = (l, r, b, f) => [
  [l, b],
  [r, b],
  [r, f],
  [l, f],
];
const prism = (out, slot, ring, a, b, color, options) =>
  extrude(out, slot, outwardRing(ring.map(X)), a, b, color, options);
const solid = (out, slot, l, r, b, f, a, h, color, options) =>
  prism(out, slot, span(l, r, b, f), a, h, color, options);
const quad = (out, slot, corners, color) => quad4(out, slot, ...corners.map((p) => P(...p)), color);
const walls = rgb('bab39d');
const stone = rgb('8c8270');
const plank = rgb('544a3e');
const dark = rgb('383229');
const clay = rgb('895c44');
const bronze = rgb('5c5842');
const rocks = ['8c8171', 'a19481', 'a49a87', '9c8e7b', 'b0a38f'].map(rgb);
const tint = (a, d) => a.map((v) => Math.max(0, Math.min(1, v + d)));
const half = passage.width / 2;
const shaftStart = 3.89;
const end = (outside) => (outside ? [outsideLeft, outsideRight] : [insideLeft, insideRight]);
const onEdge = (outside, u) => {
  const [lo, hi] = end(outside);
  return lo[1] + ((hi[1] - lo[1]) * (u - lo[0])) / (hi[0] - lo[0]);
};
const portalCenter = (outside) => (outside ? passage.outsideCenter : passage.insideCenter);
const spring = (outside) => (outside ? passage.outerSpring : passage.innerSpring);
const arch = (outside, theta, grow = 0, offset = 0) => {
  const u = portalCenter(outside) + (half + grow) * Math.cos(theta);
  return [
    u,
    spring(outside) + (passage.rise + grow) * Math.sin(theta),
    onEdge(outside, u) + offset,
  ];
};

function vault(out, tier) {
  for (const [side, outsideCorner, insideCorner] of [
    [-1, outsideLeft, insideLeft],
    [1, outsideRight, insideRight],
  ]) {
    const edge = (outside) => {
      const u = portalCenter(outside) + side * half;
      return [u, onEdge(outside, u)];
    };
    const pier = [outsideCorner, edge(true), edge(false), insideCorner];
    prism(out, 'foundation', pier, tower.base, 0.309, stone);
    prism(out, 'wall', pier, 0.299, shaftStart + 0.014, walls);
  }
  prism(out, 'wall', shell, shaftStart, tower.shaft, walls, { bottom: false, top: false });
  const sectors = [8, 12, 18, 24][tier];
  for (let i = 0; i < sectors; i++) {
    const a = Math.PI * (1 - i / sectors);
    const b = Math.PI * (1 - (i + 1) / sectors);
    const A = arch(false, a),
      B = arch(false, b);
    const C = arch(true, b),
      D = arch(true, a);
    quad(out, 'trim', [D, C, B, A], rocks[i % rocks.length]);
    for (const [outside, lowerLeft, lowerRight] of [
      [true, D, C],
      [false, A, B],
    ]) {
      const infill = [
        lowerLeft,
        lowerRight,
        [lowerRight[0], shaftStart + 0.007, lowerRight[2]],
        [lowerLeft[0], shaftStart + 0.007, lowerLeft[2]],
      ];
      if (outside) infill.reverse();
      quad(out, 'wall', infill, walls);
      const offset = outside ? 0.027 : -0.028;
      const outer = [
        arch(outside, a, 0, offset),
        arch(outside, b, 0, offset),
        arch(outside, b, 0.295, offset),
        arch(outside, a, 0.295, offset),
      ];
      if (outside) outer.reverse();
      quad(
        out,
        'trim',
        outer,
        tier < 2 ? stone : rocks[(i * 3 + (outside ? 2 : 0)) % rocks.length],
      );
    }
  }
  const trough = (outside, side) => {
    const u = portalCenter(outside) + side * (half - 0.023);
    const v = onEdge(outside, u) + (outside ? 0.027 : -0.027);
    return [u, outside ? passage.outerGround : passage.innerGround, v];
  };
  quad(
    out,
    'foundation',
    [trough(false, 1), trough(true, 1), trough(true, -1), trough(false, -1)],
    stone,
  );
  for (const outside of [true, false]) {
    for (const side of [-1, 1]) {
      const u = portalCenter(outside) + side * (half + 0.145);
      const v = onEdge(outside, u);
      solid(
        out,
        'trim',
        u - 0.143,
        u + 0.143,
        v - (outside ? 0.044 : 0.105),
        v + (outside ? 0.104 : 0.043),
        tower.base,
        spring(outside) + 0.034,
        stone,
      );
      if (outside && tier > 0) {
        const post = u + side * 0.14;
        solid(
          out,
          'trim',
          post - 0.05,
          post + 0.05,
          v + 0.074,
          v + 0.153,
          0.095,
          3.708,
          tint(stone, -0.115),
        );
      }
    }
  }
}

function canopy(out, tier) {
  const l = -3.292,
    r = 3.395;
  const a = onEdge(false, l),
    b = onEdge(false, r);
  const leftNear = [l, 7.12, a + 0.012];
  const rightNear = [r, 7.12, b + 0.015];
  const leftEave = [l - 0.104, 5.827, a - 1.455];
  const rightEave = [r + 0.104, 5.827, b - 1.455];
  quad(out, 'roof', [rightNear, leftNear, leftEave, rightEave], clay);
  const outside = F([l, a - 1.44], [r, b - 1.44]);
  fbox(out, 'wood', outside, 0, outside.length, 4.683, 5.784, -0.045, 0.044, plank);
  fbox(out, 'wood', outside, -0.11, outside.length + 0.11, 5.706, 5.866, -0.094, 0.065, dark);
  fbox(out, 'wood', outside, 0.01, outside.length - 0.01, 4.642, 4.76, -0.069, 0.061, dark);
  const supports = [4, 6, 8, 9][tier];
  for (let i = 0; i <= supports; i++) {
    const u = 0.106 + ((outside.length - 0.212) * i) / supports;
    beam(out, 'wood', outside.P(u, 4.647, -0.049), outside.P(u, 4.045, -1.306), 0.123, 0.137, dark);
    if (tier > 0 && i < supports) {
      for (const t of [0.21, 0.46, 0.71]) {
        const x = u + ((outside.length - 0.212) * t) / supports;
        fbox(out, 'wood', outside, x, x + 0.024, 4.737, 5.703, 0.038, 0.053, tint(plank, -0.046));
      }
    }
  }
}

function belfry(out, tier) {
  const gallery = span(-4.37, 4.49, -4.49, 4.37);
  prism(out, 'wood', gallery, tower.shaft - 0.025, tower.deck, dark, { bottom: true });
  const frame = gallery.map((p, i) => F(p, gallery[(i + 1) % gallery.length]));
  const supportCount = [3, 4, 5, 5][tier];
  for (const [faceIndex, face] of frame.entries()) {
    const { length, P: point } = face;
    fbox(
      out,
      'wood',
      face,
      -0.015,
      length + 0.015,
      tower.deck - 0.01,
      tower.rail,
      -0.09,
      0.025,
      plank,
    );
    fbox(
      out,
      'wood',
      face,
      -0.018,
      length + 0.018,
      tower.rail - 0.075,
      tower.rail + 0.016,
      -0.13,
      0.065,
      dark,
    );
    fbox(
      out,
      'wood',
      face,
      -0.014,
      length + 0.014,
      tower.eave - 0.225,
      tower.eave - 0.09,
      -0.115,
      0.07,
      dark,
    );
    for (let k = 0; k <= supportCount; k++) {
      const x = 0.069 + ((length - 0.138) * k) / supportCount;
      beam(
        out,
        'wood',
        point(x, tower.deck - 0.052, -0.046),
        point(x, tower.eave - 0.124, -0.046),
        0.139,
        0.153,
        dark,
      );
      if (k > 0) {
        const gap = (length - 0.138) / supportCount;
        const t = x - gap;
        beam(
          out,
          'wood',
          point(t + gap * 0.52, tower.rail + 0.008, -0.044),
          point(x - 0.047, tower.eave - 0.187, -0.044),
          0.105,
          0.107,
          dark,
        );
        beam(
          out,
          'wood',
          point(t + gap * 0.52, tower.rail + 0.008, -0.042),
          point(t + 0.044, tower.eave - 0.187, -0.042),
          0.106,
          0.109,
          dark,
        );
      }
    }
    const brackets = [2, 7, 10, 12][tier];
    for (let i = 0; i < brackets; i++) {
      const x = 0.254 + ((length - 0.508) * (i + 0.5)) / brackets;
      beam(
        out,
        'wood',
        point(x, tower.deck - 0.244, -0.026),
        point(x, tower.shaft - 0.749, -0.506),
        0.124,
        0.139,
        dark,
      );
    }
    if (tier > 0) {
      const boards = [0, 18, 27, 38][tier];
      for (let i = 1; i < boards; i++) {
        const x = (length * i) / boards;
        const k = (i * 19 + faceIndex * 11) % 17;
        const y = tower.deck - 0.039 + k * 0.007;
        fbox(
          out,
          'wood',
          face,
          x - 0.091,
          x + 0.066,
          y,
          tower.rail - 0.036,
          0.016,
          0.035,
          tint(plank, (k - 8) * 0.0041),
        );
      }
    }
  }
  if (tier > 1) {
    beam(out, 'wood', P(-3.95, 20.13, 0.17), P(3.95, 20.13, 0.17), 0.183, 0.164, dark);
    for (const [x, z, w, h] of [
      [-0.9, 0.31, 0.47, 0.53],
      [0.58, 0.25, 0.39, 0.45],
      [-0.31, -0.56, 0.37, 0.42],
      [1.04, -0.56, 0.35, 0.4],
    ]) {
      const n = tier > 2 ? 12 : 8;
      const rings = [
        [0.3, 19.92],
        [0.57, 19.78],
        [0.69, 19.54],
        [1, 19.92 - h],
      ];
      for (let j = 1; j < rings.length; j++) {
        const A = rings[j - 1],
          B = rings[j];
        const pt = ([s, y], i) => [
          x + w * s * Math.cos((i * Math.PI * 2) / n),
          y,
          z + w * s * Math.sin((i * Math.PI * 2) / n),
        ];
        for (let i = 0; i < n; i++)
          quad(out, 'metal', [pt(A, i + 1), pt(A, i), pt(B, i), pt(B, i + 1)], bronze);
      }
    }
  }
}

function hip(out, tier) {
  const apron = span(-4.66, 4.79, -4.79, 4.64);
  const crest = [
    [-0.459, -0.17],
    [0.656, -0.17],
    [0.656, -0.084],
    [-0.459, -0.084],
  ];
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4;
    quad(
      out,
      'roof',
      [
        [apron[i][0], tower.eave, apron[i][1]],
        [apron[n][0], tower.eave, apron[n][1]],
        [crest[n][0], tower.peak, crest[n][1]],
        [crest[i][0], tower.peak, crest[i][1]],
      ],
      tint(clay, (i - 1.5) * 0.012),
    );
    if (tier > 0) {
      const [a, b] = [
        [crest[i][0], tower.peak, crest[i][1]],
        [apron[i][0], tower.eave, apron[i][1]],
      ];
      beam(out, 'roof', P(...a), P(...b), 0.092, 0.084, tint(clay, -0.051));
    }
  }
  prism(out, 'wood', apron, tower.eave - 0.134, tower.eave + 0.015, dark, {
    bottom: true,
    top: false,
  });
  if (tier > 0) {
    solid(out, 'roof', -0.5, 0.695, -0.247, 0.012, tower.peak - 0.048, tower.peak + 0.051, clay);
    beam(
      out,
      'metal',
      P(0.128, tower.peak + 0.034, -0.125),
      P(0.128, tower.peak + 0.872, -0.125),
      0.034,
      0.031,
      dark,
    );
    beam(
      out,
      'metal',
      P(-0.123, tower.peak + 0.574, -0.125),
      P(0.383, tower.peak + 0.574, -0.125),
      0.027,
      0.031,
      dark,
    );
  }
}

function masonryDetails(out, tier) {
  if (!tier) return;
  for (const [faceIndex, first] of shell.entries()) {
    const face = F(first, shell[(faceIndex + 1) % shell.length]);
    const x = face.length * (faceIndex === 2 ? 0.365 : 0.548);
    const y = faceIndex === 2 ? 13.21 : 11.92;
    if (faceIndex !== 0) {
      fbox(
        out,
        'trim',
        face,
        x - 0.246,
        x + 0.246,
        y - 0.149,
        y + 0.953,
        0.007,
        0.039,
        tint(stone, 0.012),
      );
      fbox(
        out,
        'wall',
        face,
        x - 0.099,
        x + 0.099,
        y,
        y + 0.803,
        0.036,
        0.051,
        tint(stone, -0.205),
      );
    }
    const count = tier > 1 ? (tier > 2 ? 36 : 22) : 11;
    for (let i = 1; i <= count; i++) {
      const v = ((i * 53 + faceIndex * 37) % 107) / 107;
      const w = ((i * 43 + faceIndex * 61) % 113) / 113;
      const u = face.length * (0.032 + 0.899 * v);
      const y0 = 4.956 + 11.63 * w;
      const h = 0.15 + 0.108 * ((i * 19) % 9);
      const width = 0.12 + 0.101 * ((i * 13) % 11);
      const q = face.P;
      const color = tint(walls, -0.075 + (0.16 * ((i * 19 + faceIndex * 13) % 29)) / 29);
      const pts = [
        q(u, y0, 0.018),
        q(Math.min(u + width, face.length - 0.016), y0 + 0.024, 0.018),
        q(Math.min(u + 0.823 * width, face.length - 0.016), y0 + h, 0.018),
        q(u + 0.139 * width, y0 + 0.858 * h, 0.018),
      ];
      quad4(out, 'wall', ...pts, color);
    }
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  vault(out, tier);
  canopy(out, tier);
  belfry(out, tier);
  hip(out, tier);
  masonryDetails(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
