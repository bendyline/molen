import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { lettering } from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.84 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.31, metallic: 0.14 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.58 },
};

const ivory = rgb('e2dbcb');
const aged = rgb('c4bca9');
const glass = rgb('65737c');
const frame = rgb('949b95');
const sign = rgb('aa554b');
const fascia = rgb('627d83');
const signOutlines = {
  G: [
    [1, 0.81],
    [0.73, 1],
    [0.28, 1],
    [0, 0.75],
    [0, 0.24],
    [0.27, 0],
    [0.77, 0],
    [1, 0.23],
    [1, 0.49],
    [0.61, 0.49],
  ],
  O: [
    [0.3, 0],
    [0.7, 0],
    [1, 0.27],
    [1, 0.73],
    [0.7, 1],
    [0.3, 1],
    [0, 0.73],
    [0, 0.27],
  ],
};

function point(x, z) {
  const { u, v } = site.frame;
  return [x * u[0] + z * v[0], x * u[1] + z * v[1]];
}

function form(points) {
  return outwardRing(points.map(([x, z]) => point(x, z)));
}

function box(out, slot, x, z, halfWidth, halfDepth, bottom, top, tone) {
  extrude(
    out,
    slot,
    form([
      [x - halfWidth, z - halfDepth],
      [x - halfWidth, z + halfDepth],
      [x + halfWidth, z + halfDepth],
      [x + halfWidth, z - halfDepth],
    ]),
    bottom,
    top,
    tone,
    { bottom: true },
  );
}

function roundedNose(width, back, spring, bulge, level) {
  const count = [4, 6, 10, 14][level];
  const curve = Array.from({ length: count + 1 }, (_, i) => {
    const angle = (i / count) * Math.PI;
    return [width * Math.cos(angle), spring + bulge * Math.sin(angle)];
  });
  return form([[width, back], ...curve, [-width, back]]);
}

function strip(out, ring, y0, y1, level, segmented = false) {
  for (const [i, p] of ring.entries()) {
    const face = wallFace(p, ring[(i + 1) % ring.length]);
    const ranges =
      segmented && face.length > 4.4
        ? [
            [face.length * 0.18, face.length * 0.36],
            [face.length * 0.59, face.length * 0.76],
          ]
        : [[0, face.length]];
    for (const [start, end] of ranges) {
      quad4(
        out,
        'glazing',
        face.P(start, y0, 0.015),
        face.P(end, y0, 0.015),
        face.P(end, y1, 0.015),
        face.P(start, y1, 0.015),
        glass,
      );
      if (!level) continue;
      const divisions = Math.max(1, Math.round((end - start) / (level === 1 ? 1.15 : 0.49)));
      for (let c = 0; c < divisions; c++) {
        const x = start + Math.max(0.045, (c * (end - start)) / divisions);
        fbox(out, 'steel', face, x - 0.032, x + 0.032, y0, y1, 0.017, 0.062, frame);
      }
    }
  }
}

function wing(out, side) {
  const { half, chord } = site.frame;
  const tip = half[0];
  const [back, front] = chord;
  const section = [
    [side * 3.2, back, 4.17],
    [side * tip, back + 0.25, 4.34],
    [side * tip, front - 3.95, 4.34],
    [side * 3.2, front, 4.17],
  ];
  if (side > 0) section.reverse();
  const p = ([u, v, y], top) => {
    const [x, z] = point(u, v);
    return [x, y + (top ? 0 : Math.abs(u) > 4 ? -0.27 : -0.68), z];
  };
  const high = section.map((row) => p(row, true));
  const low = section.map((row) => p(row, false));
  fan(out, 'plaster', high, ivory);
  fan(out, 'wall', low.toReversed(), aged);
  for (let i = 0; i < section.length; i++) {
    const j = (i + 1) % section.length;
    quad4(out, 'plaster', low[i], low[j], high[j], high[i], ivory);
  }
}

function signAt(out, face, text, width, height, base, stroke, color, center = face.length / 2) {
  const xyz = ([x, y, z]) => face.P(center + x + width * 0.02, y, z);
  const normal = ([x, y, z]) => [
    face.along[0] * x + face.normal[0] * z,
    y,
    face.along[1] * x + face.normal[1] * z,
  ];
  lettering(
    {
      addQuad(slot, ref, points, direction, uv, tone) {
        out.addQuad(slot, ref, points.map(xyz), normal(direction), uv, tone);
      },
      addConvexPolygon(slot, ref, points, direction, uvFor, tone) {
        out.addConvexPolygon(slot, ref, points.map(xyz), normal(direction), uvFor, tone);
      },
    },
    text,
    { width, height, y: base, z: 0.045, color, slot: 'steel', stroke },
  );
  const advance = width / text.length;
  for (const [i, glyph] of Array.from(text).entries()) {
    const outline = signOutlines[glyph];
    if (!outline) continue;
    const path = outline.map(([x, y]) =>
      xyz([(i - text.length / 2 + x * 0.75) * advance, base + y * height, 0.045]),
    );
    beamPath(out, 'steel', path, stroke, stroke, color, glyph === 'O');
  }
}

const p3 = (u, v, y) => {
  const [x, z] = point(u, v);
  return [x, y, z];
};

function fin(out, level) {
  const half = 1.16;
  const end = 8.66;
  const stages = [
    [-2.05, 7.35],
    [-2.05, 9.93],
    [0.1, 10.66],
    [1.75, 11.72],
    [3.06, 13.25],
    [4.02, 15.1],
    [end, 15.1],
  ];
  const low = 7.34;
  const shelter = form([
    [-half, -2.05],
    [-half, end],
    [half, end],
    [half, -2.05],
  ]);
  extrude(out, 'wall', shelter, 6.25, low, ivory, { bottom: true });
  for (let i = 1; i < stages.length; i++) {
    const [a, y0] = stages[i - 1];
    const [b, y1] = stages[i];
    quad4(
      out,
      'plaster',
      p3(-half, a, y0),
      p3(-half, b, y1),
      p3(half, b, y1),
      p3(half, a, y0),
      ivory,
    );
    if (b === a) continue;
    quad4(
      out,
      'wall',
      p3(-half, a, low),
      p3(-half, b, low),
      p3(-half, b, y1),
      p3(-half, a, y0),
      ivory,
    );
    quad4(out, 'wall', p3(half, b, low), p3(half, a, low), p3(half, a, y0), p3(half, b, y1), ivory);
  }
  const front = wallFace(point(-half, end), point(half, end));
  fbox(out, 'plaster', front, 0.015, front.length - 0.015, low, 15.02, -0.075, 0.025, ivory);
  for (const side of [-1, 1]) {
    box(out, 'plaster', side * 1.04, end - 0.44, 0.16, 0.43, 14.94, 15.71, ivory);
    if (level >= 2) box(out, 'steel', side * 1.04, end - 0.44, 0.026, 0.026, 15.62, 17.88, frame);
  }
  if (level) {
    signAt(out, front, 'FIAT', 1.89, 3.71, 10.92, 0.105, sign);
    fbox(
      out,
      'steel',
      front,
      front.length / 2 - 0.085,
      front.length / 2 + 0.085,
      9.59,
      10.95,
      0.045,
      0.112,
      sign,
    );
    fan(
      out,
      'steel',
      [
        front.P(front.length / 2 - 0.225, 9.77, 0.103),
        front.P(front.length / 2, 9.37, 0.103),
        front.P(front.length / 2 + 0.225, 9.77, 0.103),
      ],
      sign,
    );
  }
  if (level >= 2) {
    const left = wallFace(point(-half, -1.95), point(-half, 8.51));
    const right = wallFace(point(half, 8.51), point(half, -1.95));
    signAt(out, left, 'FIAT', 2.84, 2.56, 7.88, 0.106, sign, 3.62);
    signAt(out, right, 'FIAT', 2.84, 2.56, 7.88, 0.106, sign, right.length - 3.62);
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  const [back, front] = site.frame.chord;
  const nose = site.frame.nose;
  const lower = roundedNose(3.35, back + 1.34, nose - 3.19, 1.26, level);
  extrude(out, 'wall', lower, -0.7, 3.88, ivory, { bottom: true });
  const visor = roundedNose(4.39, back + 0.85, nose - 2.0, 2.0, level);
  extrude(out, 'plaster', visor, 3.49, 4.18, ivory, { bottom: true });
  wing(out, -1);
  wing(out, 1);
  for (const x of [-4.8, 4.8])
    for (const z of [back + 2.53, -0.8, front - 1.48])
      box(out, 'wall', x, z, 0.32, 0.38, -0.48, 3.68, aged);
  const cabin = roundedNose(3.55, -3.6, nose - 2.66, 0.73, level);
  extrude(out, 'wall', cabin, 4.07, 4.58, ivory, { bottom: true });
  strip(out, cabin, 4.57, 6.07, level);
  extrude(out, 'plaster', cabin, 6.06, 7.11, ivory, { bottom: true });
  if (level >= 2) {
    strip(out, lower, 0.52, 1.89, level, true);
    const left = facade(point(-3.56, -2.4), site.frame.v);
    const right = facade(
      point(3.56, nose - 3.98),
      site.frame.v.map((n) => -n),
    );
    const width = nose - 1.58;
    signAt(out, { ...left, length: width }, 'TAGLIERO', width * 0.82, 0.53, 6.34, 0.06, fascia);
    signAt(out, { ...right, length: width }, 'TAGLIERO', width * 0.82, 0.53, 6.34, 0.06, fascia);
  }
  fin(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
