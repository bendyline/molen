import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81, metallic: 0.25 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.93 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.82, metallic: 0.37 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.96 },
};
const {
  axis,
  front,
  outer,
  shape: { crossTop },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xz = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const ring = (shape) => outwardRing(shape.map(xz));
const stone = rgb('b8ae99'),
  darkStone = rgb('918874'),
  white = rgb('e4ddce'),
  shade = rgb('bdb6a8'),
  sill = rgb('d9cebc'),
  louver = rgb('65584d'),
  bronze = rgb('776448'),
  brick = rgb('9d745f'),
  slate = rgb('596068'),
  capShade = rgb('42494d');
const tone = (a, t) => a.map((x) => Math.max(0, Math.min(1, x + t)));
const storyTop = 8.65,
  stageBottom = 9.41,
  stageTop = 16.2,
  shoulder = 11.75,
  spring = 14.45;
const octagon = (r) =>
  Array.from({ length: 8 }, (_, i) => {
    const a = (-(i + 0.5) * Math.PI) / 4;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });

function band(out, slot, f, a, b, y0, y1, d, color) {
  quad4(out, slot, f.P(a, y0, d), f.P(b, y0, d), f.P(b, y1, d), f.P(a, y1, d), color);
}
function archPanel(out, slot, f, lo, hi, bottom, spring, half, depth, color, level) {
  const c = f.length / 2;
  const head = roundArch(half, level > 1 ? 10 : 4).map(([u, y]) => [c + u, spring + y]);
  band(out, slot, f, 0, c - half, lo, hi, 0, color);
  band(out, slot, f, c + half, f.length, lo, hi, 0, color);
  band(out, slot, f, c - half, c + half, lo, bottom, 0, color);
  const path = [[c - half, bottom], ...head, [c + half, bottom]];
  for (let i = 0; i + 1 < head.length; i++) {
    const [a, b] = [head[i], head[i + 1]];
    quad4(out, slot, f.P(...a), f.P(...b), f.P(b[0], hi), f.P(a[0], hi), color);
  }
  for (let i = 0; i < path.length; i++) {
    const a = path[i],
      b = path[(i + 1) % path.length];
    quad4(
      out,
      slot,
      f.P(...b),
      f.P(...a),
      f.P(...a, -depth),
      f.P(...b, -depth),
      tone(color, -0.11),
    );
  }
  return path;
}

function shaft(out, level) {
  const footprint = ring(outer);
  extrude(out, 'rubble', footprint, -0.86, 0.58, darkStone, { bottom: true, top: false });
  for (const [i, a] of footprint.entries()) {
    const f = wallFace(a, footprint[(i + 1) % 4]),
      u = f.length / 2;
    const open = level > 0 || i % 2 === 0,
      base = 3.65,
      rise = 7.18,
      half = 0.35;
    if (open) {
      const path = archPanel(
        out,
        'rubble',
        f,
        0.58,
        storyTop,
        base,
        rise,
        half,
        0.19,
        stone,
        level,
      );
      for (let j = 0; j < path.length; j++) {
        const a = path[j],
          b = path[(j + 1) % path.length];
        tri(
          out,
          i >= 2 ? 'wood' : 'brick',
          f.P(u, base + 0.55, -0.195),
          f.P(...b, -0.195),
          f.P(...a, -0.195),
          i >= 2 ? louver : brick,
        );
      }
      const trim = roundArch(half, level > 1 ? 10 : 4);
      for (let j = 0; j + 1 < trim.length; j++) {
        const a = trim[j],
          b = trim[j + 1];
        const o = (p) => [u + p[0] * 1.53, rise + p[1] * 1.68];
        quad4(
          out,
          'stone',
          f.P(u + a[0], rise + a[1], 0.028),
          f.P(u + b[0], rise + b[1], 0.028),
          f.P(...o(b), 0.029),
          f.P(...o(a), 0.029),
          sill,
        );
      }
    } else band(out, 'rubble', f, 0, f.length, 0.58, storyTop, 0, stone);
    if (level > 1)
      for (const left of [0.02, f.length - 0.32])
        for (let j = 0; j < 17; j++) {
          // biome-ignore lint/suspicious/noApproximativeNumericConstant: masonry course spacing in metres.
          const y = 0.92 + j * 0.434;
          const len = 0.28 + ((j * 7 + i * 3) % 4) * 0.033;
          band(
            out,
            'stone',
            f,
            left,
            Math.min(f.length, left + len),
            y,
            y + 0.19,
            0.019,
            tone(sill, ((j % 4) - 2) * 0.016),
          );
        }
  }
  for (const [z, y, h] of [
    [1, 8.63, 0.39],
    [1.014, 9.02, 0.19],
    [1.034, 9.21, 0.21],
  ]) {
    extrude(out, 'stone', ring(outer.map((p) => p.map((x) => x * z))), y, y + h, sill, {
      bottom: true,
    });
  }
  extrude(out, 'plaster', ring(octagon(2.72)), 9.403, 9.58, white);
}

function upper(out, level) {
  const walls = ring(octagon(2.69));
  for (const [i, a] of walls.entries()) {
    const f = wallFace(a, walls[(i + 1) % 8]),
      u = f.length / 2,
      half = 0.452,
      depth = 0.32;
    archPanel(
      out,
      'plaster',
      f,
      stageBottom,
      stageTop,
      shoulder,
      spring,
      half,
      depth,
      white,
      level,
    );
    const archTop = spring + half;
    const count = [7, 11, 18, 22][level];
    const dy = (archTop - shoulder) / count;
    for (let j = 0; j < count; j++) {
      const y = shoulder + (j + 0.04) * dy,
        top = y + dy * (level ? 0.73 : 0.81);
      const rise = Math.max(0, top - spring);
      const width = Math.sqrt(Math.max(0.006, half * half - rise * rise)) - 0.026;
      const c = tone(louver, (((j * 3 + i) % 6) - 2) * 0.018);
      const a = f.P(u - width, y, -0.083),
        b = f.P(u + width, y, -0.083);
      const c0 = f.P(u - width, top, -0.213),
        d = f.P(u + width, top, -0.213);
      quad4(out, 'wood', a, b, d, c0, c);
      if (level > 0) quad4(out, 'wood', c0, d, b, a, tone(c, -0.043));
    }
    if (level) {
      const head = roundArch(half, level > 1 ? 10 : 4);
      for (let j = 0; j + 1 < head.length; j++) {
        const a = head[j],
          b = head[j + 1],
          morph = ([x, y]) => [u + x * 1.14, spring + y * 1.15];
        quad4(
          out,
          'stone',
          f.P(u + a[0], spring + a[1], 0.032),
          f.P(u + b[0], spring + b[1], 0.032),
          f.P(...morph(b), 0.032),
          f.P(...morph(a), 0.032),
          sill,
        );
      }
      for (const x of [0.08, f.length - 0.19]) {
        fbox(out, 'plaster', f, x, x + 0.11, stageBottom + 0.06, 15.12, -0.035, 0.048, white);
        fbox(out, 'stone', f, x - 0.03, x + 0.14, 15.05, 15.16, -0.022, 0.064, sill);
      }
      if (i % 2 === 0) {
        const hole = roundArch(0.139, level > 1 ? 8 : 5).map(([u, y]) => [u, y]);
        const ellipse = [
          ...hole,
          ...hole
            .slice(1, -1)
            .reverse()
            .map(([u, y]) => [u, -y]),
        ];
        for (let j = 0; j < ellipse.length; j++) {
          const a = ellipse[j],
            b = ellipse[(j + 1) % ellipse.length];
          tri(
            out,
            'stone',
            f.P(u, 15.68, 0.024),
            f.P(u + b[0], 15.68 + b[1], 0.024),
            f.P(u + a[0], 15.68 + a[1], 0.024),
            darkStone,
          );
        }
      }
    }
  }
  for (const [y, r, h] of [
    [16.12, 2.71, 0.09],
    [16.21, 2.785, 0.124],
    [16.334, 2.84, 0.09],
  ])
    extrude(out, 'stone', ring(octagon(r)), y, y + h, sill, { bottom: true });
  if (level > 0) {
    const shell = [
      [11.84, 0.87, 0.87],
      [12.02, 0.87, 0.87],
      [12.16, 0.76, 0.76],
      [12.58, 0.63, 0.63],
      [13.39, 0.46, 0.46],
      [13.51, 0.29, 0.29],
    ];
    lathe(out, 'bronze', xz([0, 0]), shell, level > 1 ? 16 : 10, bronze, { capTop: true });
    const beam = wallFace(xz([-1.81, 0.16]), xz([1.81, 0.16]));
    fbox(out, 'wood', beam, 0, beam.length, 13.48, 13.78, -0.32, 0, louver, { bottom: true });
  }
}

function roof(out, level) {
  const rings = [
    [16.414, 2.91],
    [16.548, 2.81],
    [16.72, 2.52],
    [17.04, 2.19],
    [17.38, 1.81],
    [17.85, 1.42],
    [18.21, 1.04],
    [18.45, 0.65],
    [18.57, 0.29],
    [18.62, 0.045],
  ];
  const selected = level
    ? [...rings]
    : [rings[0], rings[2], rings[4], rings[6], rings[8], rings[9]];
  const positions = selected.map(([y, r]) => octagon(r).map(([u, v]) => P(u, y, v)));
  for (let i = 0; i + 1 < positions.length; i++)
    for (let j = 0; j < 8; j++) {
      const a = positions[i][j],
        b = positions[i][(j + 1) % 8],
        c = positions[i + 1][(j + 1) % 8],
        d = positions[i + 1][j];
      quad4(out, 'roof', a, b, c, d, tone(slate, ((j % 4) - 1.5) * 0.019));
      if (level > 1) {
        const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
        const y = (a, v) => [a[0], a[1] + v, a[2]];
        for (const s of [0.17, 0.39, 0.61, 0.83]) {
          const p0 = y(mix(a, b, s), 0.016),
            p1 = y(mix(a, b, s + 0.019), 0.035);
          const p2 = y(mix(d, c, s + 0.019), 0.027),
            p3 = y(mix(d, c, s), 0.014);
          quad4(out, 'roof', p0, p1, p2, p3, capShade);
        }
      }
    }
  const lower = positions[0],
    inner = octagon(2.8).map(([u, v]) => P(u, 16.41, v));
  for (let i = 0; i < lower.length; i++) {
    const j = (i + 1) % lower.length;
    quad4(out, 'roof', lower[j], lower[i], inner[i], inner[j], capShade);
  }
  const f = wallFace(xz([-0.54, 0]), xz([0.54, 0]));
  fbox(out, 'stone', f, 0.48, 0.6, 18.51, crossTop, -0.062, 0.062, white, { bottom: true });
  fbox(out, 'stone', f, 0.09, 0.99, crossTop - 0.34, crossTop - 0.209, -0.05, 0.05, white, {
    bottom: true,
  });
  if (level > 1) {
    for (const [u, h] of [
      [0.09, crossTop - 0.273],
      [0.99, crossTop - 0.273],
      [0.54, crossTop - 0.061],
    ])
      fbox(out, 'stone', f, u - 0.063, u + 0.063, h - 0.067, h + 0.056, -0.069, 0.069, white, {
        bottom: true,
      });
  }
}

function build(target, level) {
  const out = withFootprintCaps(target);
  shaft(out, level);
  upper(out, level);
  roof(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
