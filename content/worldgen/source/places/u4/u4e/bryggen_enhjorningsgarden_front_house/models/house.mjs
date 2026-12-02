import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../native-map.json' with { type: 'json' };

export const surfaces = {
  lap: { slot: 'wall', graph: 'wood_painted_lap', roughness: 0.84 },
  trim: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.8 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.83 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.18 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.64 },
};

const colors = {
  ochre: 'd7a667',
  sunny: 'edbc7e',
  mud: 'b08457',
  beige: 'e7b77d',
  sage: '6b725b',
  pane: '3d4f51',
  maroon: '6c3839',
  darkRoof: '4b2929',
  white: 'ede1c4',
  stone: 'a2a295',
  stoneShade: '5c5a56',
  light: 'd8cdb2',
  redWood: '985346',
  enamel: '343838',
  dark: '241f1f',
};
for (const name of Object.keys(colors)) colors[name] = rgb(colors[name]);
const { across, front, frontage, width } = plan.axis;
const point = (u, v) => frontage.map((a, i) => a + across[i] * u + front[i] * v);
const at = (u, y, v) => {
  const [x, z] = point(u, v);
  return [x, y, z];
};
const facadeFront = facade(frontage, across);
const outline = plan.alignedOutline.slice(0, -1);
const ring = plan.ring.slice(0, -1);
const bodyEave = 9;
const pitchTop = 14.03;
const ratio = (x, a, b) => (x - a) / (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const crossHint = (back) => [lerp(0, -0.48, back), lerp(width / 2, 4.18, back)];
const beats = [
  [-1.07, bodyEave - 0.08],
  [-0.84, 9.62],
  [-0.53, 11.03],
  [-0.22, 12.8],
  [0, pitchTop],
  [0.23, 12.7],
  [0.54, 10.9],
  [0.85, 9.52],
  [1.07, bodyEave - 0.08],
];

function gable(out, v, rear, lod) {
  const [center, half] = crossHint(rear ? 1 : 0);
  const profile = beats.map(([x, y]) => [center + x * half, y]);
  for (let i = 1; i < profile.length; i++) {
    const [u0, y0] = profile[i - 1],
      [u1, y1] = profile[i];
    const q = [
      at(u0, bodyEave - 0.22, v),
      at(u1, bodyEave - 0.22, v),
      at(u1, y1 + 0.015, v),
      at(u0, y0 + 0.015, v),
    ];
    quad4(out, 'lap', ...(rear ? q.reverse() : q), rear ? colors.mud : colors.ochre);
  }
  if (lod >= 1) {
    const courseCount = lod === 1 ? 12 : 22;
    for (let i = 1; i < courseCount; i++) {
      const y = lerp(bodyEave - 0.13, pitchTop - 0.35, i / courseCount);
      const r = profile
        .flatMap(([u0, y0], j) => {
          if (!j) return [];
          const [u1, y1] = profile[j - 1];
          return y >= Math.min(y0, y1) && y < Math.max(y0, y1)
            ? [lerp(u0, u1, ratio(y, y0, y1))]
            : [];
        })
        .sort((a, b) => a - b);
      if (r.length !== 2) continue;
      const f = facade(point(0, v), rear ? across.map((x) => -x) : across);
      const [x0, x1] = rear ? [-r[1], -r[0]] : r;
      fbox(
        out,
        'lap',
        f,
        x0 + 0.06,
        x1 - 0.06,
        y - 0.031,
        y + 0.001,
        0.003,
        0.073,
        i % 4 === 0 ? colors.mud : colors.ochre,
      );
    }
  }
}

function roof(out, lod) {
  const vFront = 0.22,
    vRear = -18.94;
  const f = beats.map(([x, y]) => at((x * width) / 2, y, vFront));
  const [center, half] = crossHint(1);
  const r = beats.map(([x, y]) => at(center + x * half, y, vRear));
  for (let i = 0; i < f.length - 1; i++) {
    quad4(out, 'roof', f[i], f[i + 1], r[i + 1], r[i], i < 4 ? colors.maroon : colors.darkRoof);
    if (lod > 0) {
      const bands = lod === 1 ? 6 : lidBands(lod);
      for (let j = 1; j < bands; j++) {
        const t = j / bands;
        const map = (a, b) => a.map((x, k) => lerp(x, b[k], t) + (k === 1 ? 0.036 : 0));
        const seam = [map(f[i], r[i]), map(f[i + 1], r[i + 1])];
        beamPath(out, 'roof', seam, 0.028, 0.027, j % 4 === 0 ? colors.darkRoof : colors.maroon);
      }
    }
  }
  beamPath(
    out,
    'trim',
    f.map((p) => [p[0] + front[0] * 0.037, p[1] - 0.08, p[2] + front[1] * 0.037]),
    0.168,
    0.2,
    colors.beige,
  );
  beamPath(
    out,
    'trim',
    r.map((p) => [p[0] - front[0] * 0.015, p[1] - 0.09, p[2] - front[1] * 0.015]),
    0.13,
    0.18,
    colors.mud,
  );
  beamPath(
    out,
    'roof',
    [f[4].map((x, i) => x + (i === 1 ? 0.045 : 0)), r[4].map((x, i) => x + (i === 1 ? 0.045 : 0))],
    0.14,
    0.13,
    colors.maroon,
  );
  for (const [i, side] of [
    [0, -1],
    [f.length - 1, 1],
  ]) {
    const lipFront = at(side * (width / 2 - 0.09), bodyEave - 0.15, vFront);
    const lipRear = at(center + side * (half - 0.09), bodyEave - 0.15, vRear);
    const soffit = [f[i], r[i], lipRear, lipFront];
    quad4(out, 'trim', ...(side < 0 ? soffit.reverse() : soffit), colors.mud);
    beamPath(out, 'trim', [f[i], r[i]], 0.128, 0.132, colors.mud);
  }
}

function lidBands(lod) {
  return lod === 2 ? 18 : 39;
}

function clock(out, lod) {
  const n = [14, 24, 42, 64][lod],
    y = 11.42,
    u = 0.02;
  const f = (x, h, d) => facadeFront.P(x, h, d);
  for (let j = 0; j < n; j++) {
    const a = (2 * Math.PI * j) / n,
      b = (2 * Math.PI * (j + 1)) / n;
    const circle = (t, r, d) => f(u + Math.cos(t) * r, y + Math.sin(t) * r, d);
    tri(out, 'shade', f(u, y, 0.31), circle(a, 0.73, 0.31), circle(b, 0.73, 0.31), colors.white);
    quad4(
      out,
      'trim',
      circle(a, 0.72, 0.308),
      circle(a, 0.84, 0.24),
      circle(b, 0.84, 0.24),
      circle(b, 0.72, 0.308),
      colors.beige,
    );
    quad4(
      out,
      'trim',
      circle(a, 0.84, 0.24),
      circle(a, 0.85, 0.1),
      circle(b, 0.85, 0.1),
      circle(b, 0.84, 0.24),
      colors.beige,
    );
  }
  if (lod === 0) return;
  const hand = (a, len, width) =>
    beamPath(
      out,
      'iron',
      [f(u, y, 0.342), f(u + Math.sin(a) * len, y + Math.cos(a) * len, 0.343)],
      width,
      width,
      colors.enamel,
    );
  hand(Math.PI * 0.35, 0.48, 0.041);
  hand(Math.PI * 0.11, 0.59, 0.027);
  for (let j = 0; j < 12; j++) {
    const a = (Math.PI * j) / 6;
    const index = (r) => f(u + Math.sin(a) * r, y + Math.cos(a) * r, 0.345);
    beamPath(
      out,
      'iron',
      [index(j % 3 ? 0.53 : 0.49), index(0.67)],
      j % 3 ? 0.029 : 0.055,
      0.023,
      colors.enamel,
    );
  }
}

function shopfront(out, lod) {
  const f = facadeFront;
  const stoneY = 2.46;
  const surrounds = [
    [-2.56, 1.27],
    [0.07, 2.25],
    [2.7, 1.25],
  ];
  for (const [u, w] of surrounds) {
    const y = 0.12,
      h = 2.11;
    opening(out, f, u, y, w, h, {
      head: 'round',
      glassSlot: 'shade',
      frameSlot: 'stone',
      glass: colors.dark,
      frame: colors.stone,
      frameWidth: lod >= 1 ? 0.18 : 0.1,
      frameDepth: 0.21,
      d: 0.09,
      sill: false,
      mullions: lod >= 2 ? 1 : 0,
    });
    if (lod >= 1) {
      const points = roundArch(w * 0.5).map(([x, h0]) => f.P(u + x, y + h - w * 0.5 + h0, 0.24));
      beamPath(out, 'stone', points, 0.14, 0.135, colors.stoneShade);
      fbox(out, 'trim', f, u - w * 0.33, u + w * 0.33, 0.28, 1.51, 0.118, 0.158, colors.mud);
      fbox(out, 'stone', f, u - w * 0.59, u + w * 0.59, -0.02, 0.13, 0.028, 0.3, colors.stone);
    }
  }
  fbox(
    out,
    'stone',
    f,
    -width / 2 - 0.025,
    width / 2 + 0.025,
    stoneY - 0.13,
    stoneY + 0.07,
    0.039,
    0.18,
    colors.light,
  );
  const levels = [3.37, 6.27];
  for (let row = 0; row < levels.length; row++)
    for (const u of [-2.36, 0.04, 2.39]) {
      const y = levels[row] + (u > 2 ? 0.015 : 0),
        h = row === 0 ? 1.77 : 1.62;
      opening(out, f, u, y, 1.1, h, {
        glassSlot: 'shade',
        frameSlot: 'trim',
        glass: colors.pane,
        frame: colors.sage,
        frameWidth: lod > 0 ? 0.083 : 0.045,
        frameDepth: 0.144,
        d: 0.094,
        mullions: lod > 0 ? 1 : 0,
        transoms: lod >= 2 ? 1 : 0,
      });
    }
  for (const u of [-1.34, 1.36])
    opening(out, f, u, 10.37, 0.5, 1.14, {
      glassSlot: 'shade',
      frameSlot: 'trim',
      glass: colors.pane,
      frame: colors.sage,
      frameWidth: 0.069,
      frameDepth: 0.14,
      d: 0.102,
      mullions: lod >= 2 ? 1 : 0,
      sill: false,
    });
  if (lod > 0) {
    for (const u of [-width * 0.487, width * 0.487])
      fbox(out, 'trim', f, u - 0.095, u + 0.095, 2.43, 8.97, 0.005, 0.14, colors.beige);
  }
  clock(out, lod);
}

const signLetters = {
  B: [
    [
      [0, 0],
      [0, 1],
      [0.66, 1],
      [0.92, 0.87],
      [0.92, 0.65],
      [0.68, 0.5],
      [0, 0.5],
    ],
    [
      [0.68, 0.5],
      [1, 0.36],
      [1, 0.16],
      [0.73, 0],
      [0, 0],
    ],
  ],
  D: [
    [
      [0, 0],
      [0, 1],
      [0.66, 1],
      [1, 0.77],
      [1, 0.23],
      [0.66, 0],
      [0, 0],
    ],
  ],
  E: [
    [
      [1, 1],
      [0, 1],
      [0, 0],
      [1, 0],
    ],
    [
      [0, 0.51],
      [0.79, 0.51],
    ],
  ],
  G: [
    [
      [0.96, 0.88],
      [0.73, 1],
      [0.24, 1],
      [0, 0.76],
      [0, 0.23],
      [0.22, 0],
      [0.78, 0],
      [1, 0.22],
      [1, 0.47],
      [0.56, 0.47],
    ],
  ],
  H: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [1, 0],
      [1, 1],
    ],
    [
      [0, 0.51],
      [1, 0.51],
    ],
  ],
  I: [
    [
      [0.14, 0],
      [0.86, 0],
    ],
    [
      [0.5, 0],
      [0.5, 1],
    ],
    [
      [0.14, 1],
      [0.86, 1],
    ],
  ],
  J: [
    [
      [0.2, 1],
      [1, 1],
      [1, 0.27],
      [0.75, 0],
      [0.27, 0],
      [0, 0.24],
    ],
  ],
  N: [
    [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
  ],
  O: [
    [
      [0.25, 0],
      [0, 0.24],
      [0, 0.76],
      [0.24, 1],
      [0.76, 1],
      [1, 0.76],
      [1, 0.24],
      [0.76, 0],
      [0.25, 0],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.72, 1],
      [1, 0.82],
      [1, 0.67],
      [0.74, 0.49],
      [0, 0.49],
    ],
    [
      [0.56, 0.49],
      [1, 0],
    ],
  ],
  S: [
    [
      [1, 0.87],
      [0.75, 1],
      [0.21, 1],
      [0, 0.77],
      [0.16, 0.59],
      [0.81, 0.44],
      [1, 0.24],
      [0.79, 0],
      [0.22, 0],
      [0, 0.18],
    ],
  ],
};

function paintedSign(out, label, center, y, size) {
  const step = size * 0.66,
    left = center - (step * (label.length - 0.18)) / 2;
  for (const [i, char] of Array.from(label).entries()) {
    const letter = signLetters[char === 'Ø' ? 'O' : char];
    const strokes =
      char === 'Ø'
        ? [
            ...letter,
            [
              [0.08, -0.06],
              [0.92, 1.07],
            ],
          ]
        : letter;
    const anchor = left + i * step;
    for (const stroke of strokes) {
      const points = stroke.map(([u, v]) =>
        facadeFront.P(anchor + u * step * 0.79, y + v * size, 0.123),
      );
      beamPath(out, 'iron', points, 0.022, 0.022, colors.enamel);
    }
  }
}

function waterfrontOrnament(out, lod) {
  if (lod === 0) return;
  // The wharf's surviving timber unicorn and its small wall bracket.
  const scale = 0.94;
  const f = (x, y, d) => facadeFront.P(-0.78 + x * scale, 4.79 + y * scale, 0.24 + d);
  const forms = [
    [
      [-0.38, -0.59],
      [-0.38, -0.3],
      [-0.14, -0.07],
      [-0.12, 0.23],
      [0.04, 0.42],
      [0.21, 0.34],
      [0.25, 0.19],
      [0.11, 0.17],
      [0.14, 0.03],
      [0.01, -0.2],
      [-0.08, -0.44],
      [-0.11, -0.55],
    ],
    [
      [-0.12, -0.12],
      [0.1, -0.14],
      [0.27, -0.03],
      [0.38, -0.07],
      [0.29, -0.19],
      [0.15, -0.22],
      [0.01, -0.3],
    ],
    [
      [-0.24, -0.27],
      [-0.3, -0.52],
      [-0.41, -0.63],
      [-0.53, -0.63],
      [-0.49, -0.54],
      [-0.4, -0.37],
    ],
    [
      [-0.3, -0.17],
      [-0.4, -0.23],
      [-0.53, -0.18],
      [-0.62, -0.05],
      [-0.55, -0.07],
      [-0.46, -0.12],
    ],
    [
      [0.11, 0.36],
      [0.33, 0.59],
      [0.21, 0.32],
    ],
  ];
  for (const shape of forms)
    for (let i = 1; i + 1 < shape.length; i++)
      tri(
        out,
        'trim',
        f(...shape[0], 0.17),
        f(...shape[i + 1], 0.17),
        f(...shape[i], 0.17),
        colors.redWood,
      );
  if (lod >= 2) {
    fbox(out, 'stone', facadeFront, -1.37, -0.65, 4.15, 4.22, 0.095, 0.5, colors.stone);
    beamPath(
      out,
      'iron',
      [f(-0.41, -0.56, -0.16), f(-0.34, -0.56, 0.2)],
      0.04,
      0.042,
      colors.enamel,
    );
    beamPath(out, 'iron', [f(0.04, 0.05, -0.16), f(0.03, 0.05, 0.2)], 0.037, 0.039, colors.enamel);
    paintedSign(out, 'ENHJØRNINGEN', 0, 5.55, 0.27);
    paintedSign(out, 'SJØBODEN', 0.11, 2.48, 0.305);
  }
}

function build(out, lod) {
  const shell = withFootprintCaps(out);
  extrude(shell, 'stone', ring, -0.92, 2.46, colors.stone);
  extrude(shell, 'lap', ring, 2.44, bodyEave, colors.ochre);
  const sides = outwardRing(ring);
  if (lod >= 2)
    for (let i = 0; i < sides.length; i++) {
      const side = wallFace(sides[i], sides[(i + 1) % sides.length]);
      if (side.normal[0] * front[0] + side.normal[1] * front[1] > 0.91 || side.length < 2.4)
        continue;
      const yBase = side.length > 9.1 ? 3.41 : 4.01,
        count = Math.floor((side.length - 1.4) / 2.65);
      for (let j = 0; j < count; j++) {
        const u = (side.length / (count + 1)) * (j + 1);
        for (const y of [yBase, yBase + 2.51])
          opening(out, side, u, y, 0.8, 1.1, {
            glassSlot: 'shade',
            frameSlot: 'trim',
            glass: colors.pane,
            frame: colors.mud,
            frameWidth: 0.07,
            frameDepth: 0.124,
            d: 0.022,
            mullions: 1,
            sill: lod === 3,
          });
      }
    }
  gable(out, 0, false, lod);
  gable(out, outline[0][1], true, lod);
  roof(out, lod);
  shopfront(out, lod);
  waterfrontOrnament(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
