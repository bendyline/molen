import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.94 },
  dress: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  vault: { slot: 'roof', graph: 'plaster_lime', roughness: 0.94 },
  ballast: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
};

const ashlar = rgb('aea28d');
const cut = rgb('c3b6a2');
const limestone = rgb('b8ad99');
const weathered = rgb('938b7b');
const mold = rgb('8e8272');
const intrados = rgb('ccbaa0');
const plaster = rgb('c4b8a6');
const roundel = rgb('9c7963');
const ballast = rgb('898371');
const steel = rgb('555654');
const railHead = rgb('898581');
const wood = rgb('6f6150');
const mast = rgb('7c6759');
const { axis, stations, trackPaths, length, width, grade, masonryStart, masonryEnd } = site.bridge;
const w = width * 0.5;
const gradeDelta = grade.at(-1)[1] - grade[0][1];
const railY = (s) => grade[0][1] + gradeDelta * (s / length);
const upper = (s) => railY(s) - 0.45;
const lower = (s) => railY(s) - 22.65;

function sampler(points) {
  return (s) => {
    let j = stations.findIndex((mark) => mark >= s);
    if (j === -1) j = stations.length - 1;
    const i = Math.max(j - 1, 0);
    j = Math.max(j, 1);
    const lo = Math.max(i - 1, 0),
      hi = Math.min(j + 1, stations.length - 1);
    const span = stations[j] - stations[i];
    const t = (s - stations[i]) / span,
      t2 = t * t,
      t3 = t2 * t;
    return points[i].map((v, k) => {
      const a = (span * (points[j][k] - points[lo][k])) / (stations[j] - stations[lo]);
      const b = (span * (points[hi][k] - points[i][k])) / (stations[hi] - stations[i]);
      return (
        (2 * t3 - 3 * t2 + 1) * v +
        (t3 - 2 * t2 + t) * a +
        (-2 * t3 + 3 * t2) * points[j][k] +
        (t3 - t2) * b
      );
    });
  };
}
const frameFrom = (points) => {
  const point = sampler(points);
  return (s) => {
    const a = point(s - 0.22),
      b = point(s + 0.22);
    return facade(
      point(s),
      b.map((v, i) => v - a[i]),
    );
  };
};
const bridgeFrame = frameFrom(axis);
const trackFrames = trackPaths.map(frameFrom);

function strip(
  out,
  slot,
  A,
  B,
  d0,
  d1,
  y0,
  y1,
  h0,
  h1,
  tint,
  { ceiling = true, floor = true } = {},
) {
  const a = A.P(0, y0, d0),
    b = B.P(0, y1, d0);
  const c = B.P(0, h1, d0),
    d = A.P(0, h0, d0);
  const A0 = A.P(0, y0, d1),
    B0 = B.P(0, y1, d1);
  const C0 = B.P(0, h1, d1),
    D0 = A.P(0, h0, d1);
  quad4(out, slot, A0, B0, C0, D0, tint);
  quad4(out, slot, b, a, d, c, tint);
  if (floor) quad4(out, slot, a, b, B0, A0, tint);
  if (ceiling) quad4(out, slot, D0, C0, c, d, tint);
}

/** Closes the open end of a strip across the deck. */
function endWall(out, s, depth, y0, y1, tint) {
  const f = bridgeFrame(s);
  quad4(out, 'stone', f.P(0, y0, -depth), f.P(0, y0, depth), f.P(0, y1, depth), f.P(0, y1, -depth), tint);
}

function band(out, frame, range, height, d0, d1, thick, slot, tint, segments) {
  const [a, b] = range;
  for (let i = 0; i < segments; i++) {
    const s0 = a + ((b - a) * i) / segments;
    const s1 = a + ((b - a) * (i + 1)) / segments;
    const y0 = height(s0),
      y1 = height(s1);
    strip(out, slot, frame(s0), frame(s1), d0, d1, y0, y1, y0 + thick, y1 + thick, tint);
  }
}

/** Each bay has an actual semicircular bore, through the complete curved deck section. */
function arch(out, a, b, top, height, crown, spanW, level, shade) {
  const sides = [4, 7, 12, 18][level];
  const radius = (b - a) * 0.5;
  const center = (a + b) * 0.5;
  const course = [
    [a, top(a) - height - crown],
    ...Array.from({ length: sides - 1 }, (_, i) => {
      const angle = Math.PI * (1 - (i + 1) / sides);
      const station = center + Math.cos(angle) * radius;
      return [station, top(station) - crown - height * (1 - Math.sin(angle))];
    }),
    [b, top(b) - height - crown],
  ];
  for (let i = 0; i < sides; i++) {
    const [s0, y0] = course[i],
      [s1, y1] = course[i + 1];
    const A = bridgeFrame(s0),
      B = bridgeFrame(s1);
    strip(out, 'stone', A, B, -spanW, spanW, y0, y1, top(s0), top(s1), ashlar, {
      floor: level === 0,
    });
    if (level === 0) continue;
    quad4(
      out,
      'vault',
      A.P(0, y0, -spanW),
      B.P(0, y1, -spanW),
      B.P(0, y1, spanW),
      A.P(0, y0, spanW),
      intrados,
    );
    // Slightly proud cut blocks around the arc pick out the continuous intrados.
    for (const side of [-1, 1]) {
      const add = (F, dy, depth) => F.P(0, dy, side * (spanW + depth));
      const ring = [
        add(A, y0, 0.047),
        add(B, y1, 0.047),
        add(B, y1 + 0.66, 0.047),
        add(A, y0 + 0.66, 0.047),
      ];
      if (side < 0) ring.reverse();
      quad4(out, 'dress', ...ring, (i + shade) % 5 ? cut : limestone);
    }
  }
}

/** `onSlope`: the pier stands on the ravine side, so its plinth goes on below the footing height. */
function pier(
  out,
  station,
  width,
  halfSpan,
  ground,
  spring,
  level,
  end = false,
  onSlope = false,
) {
  const f = bridgeFrame(station);
  const y0 = Math.min(ground, spring - 0.72);
  const height = spring - y0;
  const swell = Math.min(end ? 0.85 : 0.37, height * 0.042);
  const ring = (y, a, b) => [f.P(-a, y, b), f.P(a, y, b), f.P(a, y, -b), f.P(-a, y, -b)];
  const below = ring(y0, width + swell * 0.55, halfSpan + swell);
  const above = ring(spring, width + 0.013, halfSpan);
  for (let i = 0; i < 4; i++)
    quad4(
      out,
      'stone',
      below[i],
      below[(i + 1) % 4],
      above[(i + 1) % 4],
      above[i],
      end ? weathered : ashlar,
    );
  if (level === 0) return;
  fbox(
    out,
    'dress',
    f,
    -width - 0.11,
    width + 0.11,
    spring - 0.33,
    spring + 0.06,
    -halfSpan - 0.17,
    halfSpan + 0.17,
    limestone,
    { bottom: true },
  );
  if (level >= 2 && height > 6) {
    const spread = width + swell * 0.51;
    fbox(
      out,
      'stone',
      f,
      -spread - 0.026,
      spread + 0.026,
      onSlope ? y0 - 2.6 : y0 + 0.15,
      y0 + 1.27,
      -halfSpan - swell - 0.021,
      halfSpan + swell + 0.021,
      weathered,
    );
  }
}

function disks(out, station, y, span, level) {
  const f = bridgeFrame(station);
  const sectors = level === 1 ? 7 : 12;
  for (const sign of [-1, 1]) {
    const loop = (r, depth) =>
      Array.from({ length: sectors }, (_, i) => {
        const a = (sign * i * Math.PI * 2) / sectors;
        return f.P(r * Math.cos(a), y + r * Math.sin(a), sign * (span + depth));
      });
    const outer = loop(0.58, 0.062),
      inner = loop(0.44, 0.079);
    fan(out, 'dress', inner, roundel);
    for (let i = 0; i < sectors; i++) {
      const j = (i + 1) % sectors;
      quad4(out, 'dress', outer[i], outer[j], inner[j], inner[i], cut);
    }
  }
}

const onLowerTier = (s) =>
  s >= site.bridge.lowerStations[0] - 1.15 && s <= site.bridge.lowerStations.at(-1) + 1.15;

function tier(out, { marks, footing, elevation, spanW, clear, rise, crown }, level, upperTier) {
  const halfPier = (marks[1] - marks[0] - clear) * 0.5;
  for (const [i, station] of marks.entries()) {
    const end = i === 0 || i === marks.length - 1;
    const spring = elevation(station) - rise - crown;
    const span = end ? Math.max(halfPier, upperTier ? 3.65 : 2.5) : halfPier;
    const onSlope = !upperTier || !onLowerTier(station);
    pier(out, station, span, spanW, footing[i], spring, level, end, onSlope);
    const sa = station - span,
      sb = station + span;
    // Where a wide end pier reaches under the first or last arch, the arch carries the top face
    // and the pier stands 6 cm behind its fronts.
    const parts = !end
      ? [[sa, sb, true]]
      : i === 0
        ? [
            [sa, station + halfPier, true],
            [station + halfPier, sb, false],
          ]
        : [
            [sa, station - halfPier, false],
            [station - halfPier, sb, true],
          ];
    for (const [s0, s1, ceiling] of parts) {
      const depth = ceiling ? spanW : spanW - 0.06;
      strip(
        out,
        'stone',
        bridgeFrame(s0),
        bridgeFrame(s1),
        -depth,
        depth,
        elevation(s0) - rise - crown - 0.015,
        elevation(s1) - rise - crown - 0.015,
        elevation(s0),
        elevation(s1),
        end ? weathered : ashlar,
        { floor: false, ceiling },
      );
    }
    if (end) {
      const s = i === 0 ? sa : sb;
      endWall(out, s, spanW, elevation(s) - rise - crown - 0.015, elevation(s), weathered);
    }
    if (upperTier && !end && level >= 2)
      disks(out, station, elevation(station) - 2.84, spanW, level);
  }
  for (let i = 1; i < marks.length; i++)
    arch(
      out,
      marks[i - 1] + halfPier,
      marks[i] - halfPier,
      elevation,
      rise,
      crown,
      spanW,
      level,
      i,
    );
}

function approaches(out, level) {
  for (const [i, [a, b]] of [
    [0, masonryStart],
    [masonryEnd, length],
  ].entries()) {
    // The slope falls 3 to 4 m from the track axis to the lower side of each landing.
    const floor = site.bridge.approachTerrainHeights[i] - site.terrainDatum - 6.15;
    const start = bridgeFrame(a),
      end = bridgeFrame(b);
    strip(
      out,
      'stone',
      start,
      end,
      -w + 0.73,
      w - 0.73,
      Math.min(floor, upper(a) - 0.55),
      Math.min(floor, upper(b) - 0.55),
      upper(a),
      upper(b),
      weathered,
    );
    const tip = i === 0 ? a : b;
    endWall(out, tip, w - 0.73, Math.min(floor, upper(tip) - 0.55), upper(tip), weathered);
    if (level > 0) {
      const s = i === 0 ? masonryStart : masonryEnd;
      const f = bridgeFrame(s);
      for (const side of [-1, 1]) {
        const d = side * (w + 0.16);
        fbox(
          out,
          'stone',
          f,
          i === 0 ? -2.1 : -0.35,
          i === 0 ? 0.35 : 2.1,
          Math.min(floor - 0.35, upper(s) - 0.95),
          railY(s) + 0.34,
          d - 0.26,
          d + 0.26,
          weathered,
        );
      }
    }
  }
}

function railway(out, level) {
  const span = [masonryStart, masonryEnd];
  const sections = [8, 20, 32, 48][level];
  for (const side of [-1, 1]) {
    const d = side * (w - 0.05);
    band(
      out,
      bridgeFrame,
      span,
      (s) => railY(s) - 0.47,
      d - 0.24,
      d + 0.24,
      level === 0 ? 0.86 : 1.12,
      'stone',
      limestone,
      sections,
    );
    if (level >= 1) {
      band(
        out,
        bridgeFrame,
        span,
        (s) => railY(s) + 0.62,
        d - 0.31,
        d + 0.31,
        0.16,
        'dress',
        mold,
        sections,
      );
      band(
        out,
        bridgeFrame,
        span,
        (s) => upper(s) - 0.34,
        d - 0.34,
        d + 0.34,
        0.18,
        'dress',
        weathered,
        sections,
      );
    }
  }
  if (level === 0) return;
  band(
    out,
    bridgeFrame,
    [0, length],
    (s) => railY(s) - 0.43,
    -w + 0.31,
    w - 0.31,
    0.19,
    'ballast',
    ballast,
    sections,
  );
  for (const frame of trackFrames) {
    for (const d of [-0.7175, 0.7175]) {
      band(
        out,
        frame,
        [0, length],
        (s) => railY(s) - 0.13,
        d - 0.038,
        d + 0.038,
        0.13,
        'steel',
        railHead,
        sections + 5,
      );
    }
    if (level < 2) continue;
    const spacing = level === 2 ? 1.52 : 0.69;
    for (let s = 0.36; s < length; s += spacing) {
      const y = railY(s);
      fbox(out, 'wood', frame(s), -0.102, 0.102, y - 0.236, y - 0.128, -1.24, 1.24, wood);
    }
  }
}

/**
 * Overhead line. A pair of masts stands at every second pier, one on each side of the deck, as the
 * open photographs of 2013 to 2021 show: the poles are fixed to the outside of the parapets and
 * end in the spandrel below the roundel. Each pole carries the arm over its own track.
 */
function wires(out, level) {
  if (level < 1) return;
  const marks = site.bridge.upperStations.filter((_, i) => i % 2 === 1);
  const pole = 0.12;
  const face = w + 0.3;
  for (const s of marks) {
    const f = bridgeFrame(s),
      y = railY(s);
    for (const side of [-1, 1]) {
      const box = (u, y0, y1, d0, d1, tint) =>
        fbox(
          out,
          'steel',
          f,
          -u,
          u,
          y0,
          y1,
          Math.min(side * d0, side * d1),
          Math.max(side * d0, side * d1),
          tint,
          { bottom: true },
        );
      box(pole, y - 5.9, y + 7.3, face, face + pole * 2, mast);
      if (level < 2) continue;
      for (const at of [-5.3, -1.15]) box(0.2, y + at, y + at + 0.16, w - 0.02, face + 0.3, steel);
      const d = (v) => side * v;
      beam(out, 'steel', f.P(0, y + 6.35, d(face)), f.P(0, y + 6.05, d(1.35)), 0.09, 0.09, steel);
      beam(out, 'steel', f.P(0, y + 5.1, d(face)), f.P(0, y + 6.1, d(2.9)), 0.06, 0.06, steel);
    }
  }
  if (level < 2) return;
  for (const frame of trackFrames) {
    for (let i = 1; i < marks.length; i++) {
      const a = marks[i - 1],
        b = marks[i],
        mid = (a + b) * 0.5;
      const p = (s, y) => frame(s).P(0, railY(s) + y);
      const w0 = p(a, 5.28),
        w1 = p(mid, 5.17),
        w2 = p(b, 5.28);
      beam(out, 'steel', w0, w1, 0.018, 0.017, steel);
      beam(out, 'steel', w1, w2, 0.018, 0.017, steel);
      if (level === 2) continue;
      beam(out, 'steel', p(a, 6.02), p(mid, 5.48), 0.018, 0.019, steel);
      beam(out, 'steel', p(mid, 5.48), p(b, 6.02), 0.018, 0.019, steel);
      beam(out, 'steel', w1, p(mid, 5.48), 0.017, 0.017, steel);
      beam(out, 'steel', w0, p(a, 6.08), 0.017, 0.017, steel);
      if (i === marks.length - 1) beam(out, 'steel', w2, p(b, 6.08), 0.017, 0.017, steel);
    }
  }
}

function build(out, level) {
  const { upperStations, lowerStations, upperFootings, lowerFootings } = site.bridge;
  const deckOnLower = (s, i) => (onLowerTier(s) ? lower(s) - 0.11 : upperFootings[i]);
  tier(
    out,
    {
      marks: upperStations,
      footing: upperStations.map(deckOnLower),
      elevation: upper,
      spanW: w,
      clear: 14.5,
      rise: 7.04,
      crown: 2.18,
    },
    level,
    true,
  );
  tier(
    out,
    {
      marks: lowerStations,
      footing: lowerFootings,
      elevation: lower,
      spanW: w + 0.58,
      clear: 12.6,
      rise: 5.77,
      crown: 1.65,
    },
    level,
    false,
  );
  if (level >= 1) {
    const a = lowerStations[0] - 2.5,
      b = lowerStations.at(-1) + 2.5;
    band(
      out,
      bridgeFrame,
      [a, b],
      (s) => lower(s) - 0.13,
      -w - 0.73,
      w + 0.73,
      0.27,
      'dress',
      mold,
      level === 1 ? 21 : 23,
    );
  }
  approaches(out, level);
  railway(out, level);
  wires(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
