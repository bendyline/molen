import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import ground from '../site-fit.json' with { type: 'json' };

export const surfaces = {
  terrace: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
  turf: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'Grass between flagstones',
    roughness: 0.99,
  },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.91 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  bronze: { slot: 'door', graph: 'metal_bronze_cast', roughness: 0.79 },
};

const color = {
  paving: rgb('a6a399'),
  grey: rgb('7d807a'),
  golden: rgb('978674'),
  pale: rgb('c0baaa'),
  flint: rgb('514f46'),
  ash: rgb('686459'),
  green: rgb('4b534a'),
  edge: rgb('687266'),
  bronze: rgb('4f5848'),
  soot: rgb('3d4036'),
  turf: rgb('7c7e5b'),
  dryTurf: rgb('898763'),
};
const [left, north, right, south] = ground.stageRange;
const frame = facade([0, 0], ground.across);
const { P } = frame;
const mix = (a, b, t) => a + (b - a) * t;
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const grain = (x, z) =>
  0.5 + 0.23 * Math.sin(x * 1.09 + z * 0.77) + 0.21 * Math.sin(x * 2.19 - z * 1.31);
const clip = (t) => Math.max(0, Math.min(1, t));

function terrain(u, d) {
  const { heights, columns, rows } = ground.ground;
  const c = clip((u - left) / (right - left)) * (columns - 1);
  const r = clip((d - north) / (south - north)) * (rows - 1);
  const i = Math.min(columns - 2, Math.floor(c)),
    j = Math.min(rows - 2, Math.floor(r));
  return mix(
    mix(heights[j][i], heights[j][i + 1], c - i),
    mix(heights[j + 1][i], heights[j + 1][i + 1], c - i),
    r - j,
  );
}

function irregularPanel(out, vertices, tone) {
  const center = vertices.reduce((p, q) => p.map((n, i) => n + q[i] / vertices.length), [0, 0, 0]);
  for (let j = 0; j < vertices.length; j++)
    tri(out, 'terrace', center, vertices[(j + 1) % vertices.length], vertices[j], tone);
}

function bed(out, quality) {
  const n = [12, 18, 24, 32][quality];
  const ring = (i, outer) => {
    const a = (2 * Math.PI * i) / n,
      mult = outer ? 1 : 0.87;
    const u = mult * 5.82 * Math.cos(a),
      d = mult * 3.79 * Math.sin(a) - 0.29;
    return P(u, terrain(u, d) + (outer ? 0.015 : 0.145), d);
  };
  const center = P(0, terrain(0, -0.18) + 0.145, -0.18);
  for (let i = 0; i < n; i++) {
    const a = ring(i, false),
      b = ring(i + 1, false),
      c = ring(i, true),
      d = ring(i + 1, true);
    const tone = tint(color.turf, color.dryTurf, 0.3 + 0.36 * grain(i, 3));
    tri(out, 'turf', center, b, a, tone);
    tri(out, 'turf', a, b, d, tone);
    tri(out, 'turf', a, d, c, tone);
  }
}

function pavement(out, quality) {
  const count = [5, 9, 12, 17][quality],
    rows = [4, 6, 8, 11][quality];
  const w = (right - left) / count,
    h = (south - north) / rows;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < count; i++) {
      const c = left + (i + 0.5) * w,
        d = north + (j + 0.5) * h;
      if (Math.hypot((c - 0.046) / 6.3, (d + 0.21) / 4.02) > 0.985) continue;
      const gap = [0.023, 0.026, 0.034, 0.043][quality];
      const jitter = (a, b) => (quality < 2 ? 0 : (grain(a, b) - 0.5) * 0.12);
      const x1 = c - w / 2 + gap + jitter(j, i),
        x2 = c + w / 2 - gap + jitter(j + 1, i + 1);
      const z1 = d - h / 2 + gap + jitter(i, 2 * j),
        z2 = d + h / 2 - gap + jitter(i + 1, 2 * j);
      const inset = quality < 2 ? 0 : 0.071 + 0.04 * grain(j, i);
      const corners =
        quality < 2
          ? [
              [x1, z1],
              [x2, z1],
              [x2, z2],
              [x1, z2],
            ]
          : [
              [x1, z1 + inset],
              [x1 + inset, z1],
              [x2 - inset, z1],
              [x2, z1 + inset],
              [x2, z2 - inset],
              [x2 - inset, z2],
              [x1 + inset, z2],
              [x1, z2 - inset],
            ];
      const points = corners.map(([u, d], k) =>
        P(u, terrain(u, d) + 0.178 + 0.019 * grain(i + j, k), d),
      );
      const tone = tint(
        tint(color.paving, color.grey, grain(j, i) * 0.53),
        color.golden,
        0.19 * grain(j, 2 * i + 1),
      );
      irregularPanel(out, points, tone);
      if (quality < 2) continue;
      for (let k = 0; k < points.length; k++) {
        const a = points[k],
          b = points[(k + 1) % points.length];
        quad4(
          out,
          'terrace',
          a,
          b,
          b.map((v, i) => (i === 1 ? v - 0.22 : v)),
          a.map((v, i) => (i === 1 ? v - 0.22 : v)),
          tint(tone, color.grey, 0.47),
        );
      }
    }
}

function stone(out, quality) {
  const y = ground.stoneBase;
  fbox(out, 'stone', frame, -1.17, 1.17, y - 0.17, y + 0.029, -0.94, 1.1, color.ash);
  fbox(out, 'stone', frame, -0.99, 0.99, y + 0.019, y + 0.108, -0.79, 0.91, color.flint);
  const levels = [
    { left: -0.86, right: 0.86, back: -0.686, front: 0.294, y: y + 0.105 },
    { left: -0.86, right: 0.86, back: -0.686, front: 0.294, y: y + 0.838 },
    { left: -0.825, right: 0.825, back: -0.642, front: 0.257, y: y + 0.878 },
  ];
  const corners = ({ left, right, back, front, y }) => [
    P(left, y, back),
    P(right, y, back),
    P(right, y, front),
    P(left, y, front),
  ];
  const outline = levels.map(corners);
  for (let r = 0; r < 2; r++)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad4(
        out,
        'stone',
        outline[r][i],
        outline[r + 1][i],
        outline[r + 1][j],
        outline[r][j],
        tint(color.flint, color.ash, 0.29 * grain(r, i)),
      );
    }
  const [a, b, c, d] = outline[2];
  quad4(out, 'stone', a, d, c, b, color.ash);
  if (quality < 2) return;
  const d0 = 0.297;
  // A small dark face insert and uneven edge reflect the photographed stained stone.
  fbox(
    out,
    'stone',
    frame,
    -0.615,
    -0.522,
    y + 0.589,
    y + 0.71,
    d0 - 0.005,
    d0 + 0.004,
    tint(color.flint, color.soot, 0.67),
  );
  for (let j = 0; j < 5; j++) {
    const x = -0.7 + j * 0.35;
    const low = y + 0.123 + grain(j, 2) * 0.14,
      top = low + 0.27 * grain(j, 7);
    tri(
      out,
      'stone',
      P(x, low, d0),
      P(x + 0.026, top, d0),
      P(x + 0.071, top + 0.07, d0),
      tint(color.flint, color.ash, 0.37),
    );
  }
}

function shaft(out, u, d, base, high, r0, r1, n, tone) {
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    const at = (y, r, a) => P(u + r * Math.cos(a), y, d + r * Math.sin(a));
    quad4(out, 'metal', at(base, r0, a), at(high, r1, a), at(high, r1, b), at(base, r0, b), tone);
  }
}

function gasLanterns(out, quality) {
  const n = [4, 5, 7, 8][quality];
  for (const [i, [u, d, grade]] of ground.postBases.entries()) {
    const base = grade - 0.1,
      y = grade + 3.24 + 0.078 * grain(i, 3);
    shaft(out, u, d, base, y - 0.081, 0.049, 0.036, n, tint(color.green, color.edge, 0.44));
    if (quality > 0) {
      shaft(out, u, d, grade + 0.11, grade + 0.34, 0.075, 0.066, n, color.green);
      fbox(
        out,
        'bronze',
        frame,
        u - 0.057,
        u + 0.056,
        y - 0.167,
        y - 0.066,
        d - 0.076,
        d + 0.12,
        color.bronze,
      );
    }
    const off = i === 0 || i === 3 ? 0.168 : i === 1 ? 0.081 : 0.097;
    const arm = [P(u, y - 0.071, d), P(u, y + 0.044, d + off)];
    beam(out, 'metal', ...arm, 0.055, 0.073, color.green);
    fbox(
      out,
      'metal',
      frame,
      u - 0.122,
      u + 0.122,
      y - 0.012,
      y + 0.082,
      d + off - 0.081,
      d + off + 0.152,
      color.green,
    );
    fbox(
      out,
      'metal',
      frame,
      u - 0.144,
      u + 0.145,
      y + 0.07,
      y + 0.112,
      d + off - 0.11,
      d + off + 0.183,
      color.edge,
    );
    if (quality < 2) continue;
    fbox(
      out,
      'bronze',
      frame,
      u - 0.083,
      u + 0.084,
      y - 0.027,
      y + 0.018,
      d + off - 0.038,
      d + off + 0.121,
      color.bronze,
    );
    fbox(
      out,
      'bronze',
      frame,
      u - 0.074,
      u + 0.076,
      y - 0.054,
      y - 0.018,
      d + off - 0.021,
      d + off + 0.096,
      color.soot,
    );
    for (const q of [-1, 1])
      beam(
        out,
        'metal',
        P(u + q * 0.024, y - 0.23, d - 0.017),
        P(u + q * 0.099, y - 0.012, d + off + 0.026),
        0.017,
        0.018,
        color.green,
      );
  }
}

function build(out, quality) {
  bed(out, quality);
  pavement(out, quality);
  stone(out, quality);
  gasLanterns(out, quality);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
