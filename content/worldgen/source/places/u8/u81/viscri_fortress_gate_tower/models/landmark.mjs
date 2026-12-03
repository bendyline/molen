import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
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
const walls = rgb('dbd7c7');
const stone = rgb('a29b89');
const plank = rgb('544a3e');
const dark = rgb('383229');
const clay = rgb('955f49');
const bronze = rgb('4f493d');
const rocks = ['8c8171', 'a19481', 'a49a87', '9c8e7b', 'b0a38f'].map(rgb);
const tint = (a, d) => a.map((v) => Math.max(0, Math.min(1, v + d)));
const half = passage.width / 2;
const shaftStart = 4.512;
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

function gatesAndSteps(out, tier) {
  const { outerDoorDepth, width, outerGround, outerSpring, rise, outsideCenter } = passage;
  const radius = width * 0.5 - 0.025;
  const doorV = onEdge(true, outsideCenter) - outerDoorDepth;
  const leaves = [
    [-radius, -0.017],
    [0.017, radius],
  ];
  const point = (du, y, v) => P(outsideCenter + du, y, v);
  const crown = (x) =>
    outerSpring + rise * Math.sqrt(Math.max(0, 1 - (x / radius) * (x / radius))) - 0.023;
  for (const [i, [lo, hi]] of leaves.entries()) {
    const face = 'wood';
    const n = [5, 8, 12, 15][tier];
    const roof = Array.from({ length: n + 1 }, (_, j) => hi - ((hi - lo) * j) / n).map((x) => [
      x,
      crown(x),
    ]);
    const profile = [[lo, outerGround], [hi, outerGround], ...roof];
    fan(out, face, profile.map(([x, y]) => point(x, y, doorV)).reverse(), tint(dark, i * 0.017));
    fan(
      out,
      face,
      profile.map(([x, y]) => point(x, y, doorV - 0.142)),
      woodTone(i),
    );
    if (tier > 0) {
      const q = F([outsideCenter + hi, doorV + 0.014], [outsideCenter + lo, doorV + 0.014]);
      const back = F([outsideCenter + lo, doorV - 0.152], [outsideCenter + hi, doorV - 0.152]);
      for (const f of [q, back]) {
        for (let j = 1; j < n; j++) {
          const u = (f.length * j) / n;
          const x = f === q ? hi - u : lo + u;
          fbox(
            out,
            'wood',
            f,
            u - 0.021,
            u + 0.023,
            outerGround + 0.04,
            crown(x) - 0.037,
            -0.019,
            0.017,
            tint(plank, (((j * 7) % 11) - 5) * 0.009),
          );
        }
        for (const y of [0.83, 1.594, 2.11])
          fbox(
            out,
            'wood',
            f,
            0.046,
            f.length - 0.045,
            y - 0.053,
            y + 0.055,
            -0.036,
            0.038,
            woodTone(i),
          );
      }
    }
  }
  beam(
    out,
    'wood',
    point(0, outerGround, doorV - 0.086),
    point(0, crown(0) - 0.012, doorV - 0.086),
    0.105,
    0.139,
    dark,
  );
  const frontV = onEdge(true, outsideCenter);
  const stepWidth = radius + 0.197;
  for (let i = 0; i < 3; i++) {
    const reach = frontV + 0.128 + 0.348 * (i + 1);
    const y = outerGround - 0.146 * i;
    solid(
      out,
      'trim',
      outsideCenter - stepWidth,
      outsideCenter + stepWidth,
      frontV - 0.096,
      reach,
      tower.base,
      y,
      tint(stone, -0.019 * i),
    );
  }
}
const woodTone = (i) => tint(plank, -0.093 + i * 0.023);

function gallery(out, tier) {
  const skirt = span(-5.218, 5.268, -5.073, 5.077);
  prism(out, 'wood', skirt, tower.shaft - 0.067, tower.deck, dark, { bottom: true });
  for (let i = 0; i < skirt.length; i++) {
    const f = F(skirt[i], skirt[(i + 1) % skirt.length]);
    fbox(
      out,
      'wood',
      f,
      -0.009,
      f.length + 0.011,
      tower.deck + 0.042,
      tower.rail,
      -0.093,
      0.032,
      plank,
    );
    fbox(out, 'wood', f, 0, f.length, tower.rail - 0.098, tower.rail + 0.045, -0.116, 0.059, dark);
    fbox(
      out,
      'wood',
      f,
      -0.015,
      f.length + 0.011,
      tower.eave - 0.215,
      tower.eave - 0.093,
      -0.099,
      0.066,
      plank,
    );
    const n = [4, 6, 7, 8][tier];
    for (let j = 0; j <= n; j++) {
      const x = 0.072 + ((f.length - 0.145) * j) / n;
      beam(
        out,
        'wood',
        f.P(x, tower.deck + 0.02, -0.048),
        f.P(x, tower.eave - 0.131, -0.047),
        0.129,
        0.155,
        dark,
      );
      if (tier > 0 && j > 0) {
        beam(
          out,
          'wood',
          f.P(x - 0.25, tower.rail + 0.048, -0.027),
          f.P(x - 0.029, tower.eave - 0.156, -0.026),
          0.104,
          0.114,
          dark,
        );
        beam(
          out,
          'wood',
          f.P(x, tower.deck - 0.057, -0.046),
          f.P(x, tower.shaft - 0.674, -0.511),
          0.121,
          0.142,
          dark,
        );
      }
    }
    if (tier > 0) {
      const n = [0, 20, 33, 41][tier];
      for (let j = 0; j < n; j++) {
        const a = (f.length * j) / n + 0.01,
          b = (f.length * (j + 1)) / n - 0.01;
        const tone = tint(plank, (((j * 17 + i * 13) % 23) - 11) * 0.0041);
        const y = tower.deck + 0.019 + ((j * 13) % 7) * 0.017;
        fbox(out, 'wood', f, a, b, y, tower.rail - 0.033, 0.012, 0.046, tone);
        const tip = tower.deck - 0.177 + ((j * 7) % 9) * 0.004;
        tri(
          out,
          'wood',
          f.P(a, y, 0.044),
          f.P((a + b) * 0.5, tip, 0.051),
          f.P(b, y, 0.043),
          tint(tone, -0.011),
        );
      }
    }
  }
}

function hip(out, tier) {
  const lower = span(-5.536, 5.569, -5.406, 5.398);
  const shoulder = span(-3.509, 3.589, -3.123, 3.228);
  const crest = [
    [-0.813, -0.048],
    [0.905, -0.048],
    [0.905, 0.16],
    [-0.813, 0.16],
  ];
  const breakY = 17.614;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      a = lower[i],
      b = lower[j],
      c = shoulder[j],
      d = shoulder[i];
    quad(
      out,
      'roof',
      [
        [a[0], tower.eave, a[1]],
        [b[0], tower.eave, b[1]],
        [c[0], breakY, c[1]],
        [d[0], breakY, d[1]],
      ],
      tint(clay, (i - 1) * 0.011),
    );
    quad(
      out,
      'roof',
      [
        [d[0], breakY, d[1]],
        [c[0], breakY, c[1]],
        [crest[j][0], tower.peak, crest[j][1]],
        [crest[i][0], tower.peak, crest[i][1]],
      ],
      tint(clay, (i - 1) * 0.013 - 0.019),
    );
    if (tier > 0) {
      beam(
        out,
        'roof',
        P(a[0], tower.eave, a[1]),
        P(d[0], breakY, d[1]),
        0.115,
        0.099,
        tint(clay, -0.049),
      );
      beam(
        out,
        'roof',
        P(d[0], breakY, d[1]),
        P(crest[i][0], tower.peak, crest[i][1]),
        0.12,
        0.103,
        tint(clay, -0.046),
      );
    }
  }
  prism(out, 'wood', lower, tower.eave - 0.145, tower.eave + 0.012, dark, {
    bottom: true,
    top: false,
  });
  if (tier > 0) {
    solid(
      out,
      'roof',
      -0.863,
      0.947,
      -0.062,
      0.174,
      tower.peak - 0.023,
      tower.peak + 0.078,
      tint(clay, -0.022),
    );
    for (const x of [-0.796, 0.889]) {
      beam(
        out,
        'metal',
        P(x, tower.peak + 0.024, 0.043),
        P(x, tower.peak + 0.879, 0.042),
        0.045,
        0.058,
        bronze,
      );
      solid(
        out,
        'metal',
        x - 0.089,
        x + 0.089,
        -0.038,
        0.13,
        tower.peak + 0.466,
        tower.peak + 0.617,
        bronze,
      );
    }
  }
}

function masonryDetails(out, tier) {
  if (!tier) return;
  const slots = [
    [[0.327, 7.03]],
    [
      [0.407, 4.96],
      [0.497, 7.43],
      [0.43, 10.227],
    ],
    [[0.573, 8.06]],
    [
      [0.473, 5.53],
      [0.51, 8.21],
      [0.493, 10.57],
    ],
  ];
  for (const [i, a] of shell.entries()) {
    const face = F(a, shell[(i + 1) % shell.length]);
    for (const [x, y] of slots[i]) {
      opening(out, face, x * face.length, y, 0.238, 0.676, {
        head: 'flat',
        d: 0.025,
        glassSlot: 'wood',
        glass: dark,
        frameSlot: 'trim',
        frame: stone,
        frameWidth: tier > 1 ? 0.069 : 0,
        sill: false,
      });
    }
    const n = [0, 6, 12, 24][tier];
    for (let j = 1; j <= n; j++) {
      const a = ((j * 47 + i * 21) % 83) / 83;
      const x = face.length * (0.03 + 0.897 * a);
      const y = 0.41 + (((j * 13 + i * 27) % 97) / 97) * 9.325;
      if (i % 2 === 0 && y < shaftStart + 0.04) continue;
      const w = 0.071 + (((j * 37 + i * 7) % 41) / 41) * 0.739;
      const h = 0.068 + (((j * 19 + i * 31) % 43) / 43) * 0.503;
      quad4(
        out,
        'wall',
        face.P(x, y, 0.016),
        face.P(Math.min(x + w, face.length - 0.014), y + 0.027, 0.016),
        face.P(Math.min(x + w * 0.82, face.length - 0.014), y + h, 0.016),
        face.P(x + w * 0.114, y + h * 0.81, 0.016),
        tint(walls, -0.039 - mathNoise(j, i)),
      );
    }
  }
}
const mathNoise = (i, j) => ((i * 11 + j * 7) % 21) * 0.003;

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  vault(out, tier);
  gatesAndSteps(out, tier);
  gallery(out, tier);
  hip(out, tier);
  masonryDetails(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
