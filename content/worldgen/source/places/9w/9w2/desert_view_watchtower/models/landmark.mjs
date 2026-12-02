import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.95 },
  band: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.91 },
  deck: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.94 },
  oak: { slot: 'wall', graph: 'wood_plain', roughness: 0.87 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.33 },
};

const ochre = rgb('b48f67');
const buff = rgb('cdb58d');
const umber = rgb('947353');
const charcoal = rgb('453a32');
const panes = rgb('334955');
const ref = 'palette:#ffffff';
const tau = 2 * Math.PI;

function radius(y) {
  return 4.02 - 0.037 * Math.max(0, y);
}

function shaftPoint(a, y, depth = 0) {
  const r = radius(y) - depth;
  return [0.045 + r * Math.cos(a), y, -0.21 + r * Math.sin(a)];
}

function crown(angle) {
  const notch = Math.max(0, (Math.cos(5 * angle) - 0.89) / 0.11);
  return 21.18 + 0.14 * Math.sin(17 * angle + 0.63) - notch * 0.44;
}

function cutShaft(out, lod) {
  const count = [16, 24, 40, 64][lod];
  const windowLine = (angle, halfWidth, low, high) => ({ angle, halfWidth, low, high });
  const windows = [
    ...Array.from({ length: 8 }, (_, i) => windowLine(0.25 + (i * tau) / 8, 0.16, 16.72, 18.53)),
    windowLine(0.16, 0.085, 11.88, 12.66),
    windowLine(1.09, 0.13, 10.66, 11.5),
    windowLine(2.04, 0.074, 12.76, 13.3),
    windowLine(3.2, 0.12, 11.04, 11.95),
    windowLine(4.39, 0.085, 9.82, 10.45),
    windowLine(5.63, 0.12, 11.92, 12.98),
    windowLine(0.98, 0.115, 6.03, 7.14),
    windowLine(2.58, 0.12, 6.03, 7.23),
    windowLine(4.77, 0.145, 5.88, 7.61),
    windowLine(5.44, 0.083, 7.11, 7.81),
  ].slice(0, lod === 0 ? 8 : undefined);
  const edges = [
    ...new Set([
      0,
      tau,
      ...Array.from({ length: count }, (_, i) => (i * tau) / count),
      ...windows.flatMap(({ angle, halfWidth }) => [angle - halfWidth, angle + halfWidth]),
    ]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < edges.length; i++) {
    const left = edges[i - 1],
      right = edges[i];
    const center = (left + right) / 2;
    const win = windows.filter(({ angle, halfWidth }) => Math.abs(angle - center) < halfWidth);
    const heights = [
      -2.7,
      2.5,
      6.95,
      7.28,
      12.02,
      12.33,
      15.6,
      19.83,
      ...win.flatMap(({ low, high }) => [low, high]),
    ].sort((a, b) => a - b);
    for (let j = 1; j < heights.length; j++) {
      const low = heights[j - 1],
        high = heights[j];
      if (win.some((w) => (low + high) / 2 > w.low && (low + high) / 2 < w.high)) continue;
      const band = (low >= 6.95 && high <= 7.28) || (low >= 12.02 && high <= 12.33);
      const tint = band ? buff : low < 2.5 ? umber : ochre;
      quad4(
        out,
        band ? 'band' : 'stone',
        shaftPoint(left, low),
        shaftPoint(left, high),
        shaftPoint(right, high),
        shaftPoint(right, low),
        tint,
      );
    }
    quad4(
      out,
      'stone',
      shaftPoint(left, 19.83),
      shaftPoint(left, crown(left)),
      shaftPoint(right, crown(right)),
      shaftPoint(right, 19.83),
      ochre,
    );
    if (lod > 0) {
      quad4(
        out,
        'band',
        shaftPoint(left, crown(left)),
        shaftPoint(left, crown(left), 0.33),
        shaftPoint(right, crown(right), 0.33),
        shaftPoint(right, crown(right)),
        buff,
      );
      quad4(
        out,
        'stone',
        shaftPoint(right, 20.17, 0.33),
        shaftPoint(right, crown(right), 0.33),
        shaftPoint(left, crown(left), 0.33),
        shaftPoint(left, 20.17, 0.33),
        ochre,
      );
    }
  }
  for (const w of windows) {
    const a = w.angle - w.halfWidth,
      b = w.angle + w.halfWidth;
    const outer = [
      shaftPoint(a, w.low),
      shaftPoint(a, w.high),
      shaftPoint(b, w.high),
      shaftPoint(b, w.low),
    ];
    const inner = [
      shaftPoint(a, w.low, 0.27),
      shaftPoint(a, w.high, 0.27),
      shaftPoint(b, w.high, 0.27),
      shaftPoint(b, w.low, 0.27),
    ];
    quad4(out, 'glass', ...inner, panes);
    if (lod > 0) {
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        quad4(out, 'band', outer[i], outer[j], inner[j], inner[i], charcoal);
      }
      quad4(
        out,
        'oak',
        shaftPoint(a - 0.012, w.high - 0.035, 0.145),
        shaftPoint(a - 0.012, w.high + 0.075, 0.145),
        shaftPoint(b + 0.012, w.high + 0.075, 0.145),
        shaftPoint(b + 0.012, w.high - 0.035, 0.145),
        charcoal,
      );
    }
  }
  for (let i = 1; i < edges.length; i++) {
    const a = edges[i - 1],
      b = edges[i];
    tri(
      out,
      'deck',
      shaftPoint(a, 20.17, 0.31),
      [0.045, 20.17, -0.21],
      shaftPoint(b, 20.17, 0.31),
      umber,
    );
  }
  if (lod >= 2) {
    for (const angle of [0, Math.PI * 0.8, Math.PI * 1.6]) {
      const a = angle - 0.083,
        b = angle + 0.083;
      for (const y of [20.87, 21.11])
        beam(out, 'oak', shaftPoint(a, y, 0.16), shaftPoint(b, y, 0.16), 0.065, 0.074, charcoal);
    }
  }
}

function rubbleFooting(out, lod) {
  const count = [0, 16, 36, 62][lod];
  const colors = [umber, ochre, buff, ochre];
  for (let i = 0; i < count; i++) {
    const angle = i * 2.399963229728653;
    const bottom = -0.44 + 2.38 * (((i * 11) % 17) / 17);
    const height = 0.21 + 0.53 * (((i * 13) % 19) / 19);
    const halfWidth = 0.031 + 0.054 * (((i * 3) % 11) / 11);
    const [a, b, c, d] = [
      shaftPoint(angle - halfWidth, bottom, 0.035),
      shaftPoint(angle - halfWidth * 0.71, bottom + height, -0.08),
      shaftPoint(angle + halfWidth * 0.68, bottom + height * 0.85, -0.21),
      shaftPoint(angle + halfWidth, bottom + height * 0.22, -0.21),
    ];
    const middle = shaftPoint(angle, bottom + height * 0.51, -0.37);
    const tint = colors[i % colors.length];
    for (const [start, end] of [
      [a, b],
      [b, c],
      [c, d],
      [d, a],
    ])
      tri(out, 'stone', start, end, middle, tint);
  }
}

function wing(out, lod) {
  const ring = controls.kivaOutline.slice(0, -1);
  const low = -2.5;
  const roof = 3.91;
  const deck = withFootprintCaps(out);
  const index = (i) => (i + ring.length) % ring.length;
  const inward = ([x, z], [a, b]) => {
    const length = Math.hypot(a - x, b - z);
    return [(z - b) / length, (a - x) / length];
  };
  const inner = ring.map(([x, z], i) => {
    const a = inward(ring[index(i - 1)], ring[i]);
    const b = inward(ring[i], ring[index(i + 1)]);
    return [x + 0.19 * (a[0] + b[0]), z + 0.19 * (a[1] + b[1])];
  });
  const vertex = ([x, z], y) => [x, y, z];
  const rim = (i) => 4.59 + 0.11 * Math.sin(i * 2.6);
  for (let i = 0; i < ring.length; i++) {
    const j = index(i + 1);
    const a = ring[i],
      b = ring[j];
    const side = (t, y, depth = 0) =>
      [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t].map(
        (v, axis) => v + (axis === 1 ? 0 : inward(a, b)[axis / 2] * depth),
      );
    const span = (s0, s1, bottom, top, material, tone, depth = 0) =>
      quad4(
        out,
        material,
        side(s0, bottom, depth),
        side(s0, top, depth),
        side(s1, top, depth),
        side(s1, bottom, depth),
        tone,
      );
    if (i === 2) {
      span(0, 1, low, 0.29, 'stone', ochre);
      span(0, 0.23, 0.29, 2.58, 'stone', ochre);
      span(0.74, 1, 0.29, 2.58, 'stone', ochre);
      span(0, 1, 2.58, roof, 'stone', ochre);
      span(0.21, 0.76, 2.51, 2.73, 'oak', charcoal, -0.055);
      span(0.23, 0.74, 0.29, 2.58, 'oak', charcoal, 0.47);
      quad4(
        out,
        'stone',
        side(0.23, 0.29),
        side(0.23, 0.29, 0.47),
        side(0.23, 2.58, 0.47),
        side(0.23, 2.58),
        umber,
      );
      quad4(
        out,
        'stone',
        side(0.74, 0.29),
        side(0.74, 2.58),
        side(0.74, 2.58, 0.47),
        side(0.74, 0.29, 0.47),
        umber,
      );
      quad4(
        out,
        'band',
        side(0.23, 0.29),
        side(0.74, 0.29),
        side(0.74, 0.29, 0.47),
        side(0.23, 0.29, 0.47),
        buff,
      );
    } else {
      span(0, 1, low, roof, 'stone', ochre);
    }
    quad4(
      out,
      'stone',
      vertex(a, roof),
      vertex(a, rim(i)),
      vertex(b, rim(j)),
      vertex(b, roof),
      ochre,
    );
    if (lod > 0) {
      quad4(
        out,
        'band',
        vertex(a, rim(i)),
        vertex(inner[i], rim(i)),
        vertex(inner[j], rim(j)),
        vertex(b, rim(j)),
        buff,
      );
      quad4(
        out,
        'stone',
        vertex(inner[j], roof),
        vertex(inner[j], rim(j)),
        vertex(inner[i], rim(i)),
        vertex(inner[i], roof),
        ochre,
      );
    }
  }
  if (
    !deck.addCap(
      'deck',
      ref,
      inner,
      [],
      () => roof,
      [0, 1, 0],
      ([x, , z]) => [x, z],
      umber,
    )
  )
    throw new Error('Unable to triangulate the Kiva roof outline');
  if (lod > 0) {
    const sides = [0, 10, 14, 20][lod];
    const center = controls.kivaAnnexCenter;
    loft(
      out,
      'band',
      [
        radialRing(roof - 0.015, 1.9, 1.9, sides, center),
        radialRing(4.54, 1.82, 1.82, sides, center),
        radialRing(4.57, 1.87, 1.87, sides, center),
        radialRing(4.66, 1.87, 1.87, sides, center),
      ],
      buff,
    );
  }
}

function build(out, lod) {
  cutShaft(out, lod);
  rubbleFooting(out, lod);
  wing(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
