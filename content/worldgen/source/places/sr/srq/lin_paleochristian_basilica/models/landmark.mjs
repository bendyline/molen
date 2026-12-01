import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  worn: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.98 },
  sand: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  tesserae: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.94 },
};

const {
  axis,
  front,
  shape: { walls, mosaicRoom },
  gradeGrid,
} = site;
const P = ([u, y, v]) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const q = (out, slot, points, color) => quad4(out, slot, ...points.map(P), color);
const t = (out, slot, points, color) => tri(out, slot, ...points.map(P), color);
const top = (out, slot, points, color) => {
  for (const [a, b, c] of [
    [points[0], points[1], points[2]],
    [points[0], points[2], points[3]],
  ]) {
    const sign = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
    if (Math.abs(sign) > 1e-6) t(out, slot, sign > 0 ? [a, b, c] : [a, c, b], color);
  }
};
const limestone = rgb('999080'),
  coping = rgb('aaa18f'),
  packing = rgb('9a8b72'),
  chalk = rgb('b3a895');
const colors = ['8b765c', '9c8b75', 'b6a88a', '73604f', '62534a', '9e8264', 'c1b296', 'a08063'].map(
  rgb,
);
const tone = (rgb, n) => rgb.map((v) => Math.max(0, Math.min(1, v + n)));
const unit = (a, b) => {
  const u = b[0] - a[0],
    v = b[1] - a[1],
    d = Math.hypot(u, v);
  return [u / d, v / d];
};
const plus = (a, b, scale) => [a[0] + b[0] * scale, a[1] + b[1] * scale];
const R = ([u, v], y) => [u, y, v];
const F = (u, v) => mosaicRoom.bed + mosaicRoom.pitchU * u + mosaicRoom.pitchV * v;

function grade(u, v) {
  const { center, spacing, values } = gradeGrid;
  const x = u / spacing + center,
    z = v / spacing + center,
    i = Math.floor(x),
    j = Math.floor(z);
  const a = x - i,
    b = z - j;
  return (
    (values[j][i] * (1 - a) + values[j][i + 1] * a) * (1 - b) +
    (values[j + 1][i] * (1 - a) + values[j + 1][i + 1] * a) * b
  );
}

function sampledLine(points, tier) {
  if (tier < 1) {
    if (points.length < 7) return points;
    return points.filter((_, i) => i === 0 || i === points.length - 1 || i % 2 === 0);
  }
  const stations = [points[0]];
  const spacing = [0, 1.492, 0.769, 0.474][tier];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    const count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / spacing);
    for (let j = 1; j <= count; j++)
      stations.push([a[0] + ((b[0] - a[0]) * j) / count, a[1] + ((b[1] - a[1]) * j) / count]);
  }
  return stations;
}

function limestoneRun(out, wall, tier, run) {
  const points = sampledLine(wall.line, tier);
  const section = points.map((p, i) => {
    const a = unit(points[Math.max(0, i - 1)], points[Math.max(1, i)]);
    const b = unit(
      points[Math.min(i, points.length - 2)],
      points[Math.min(i + 1, points.length - 1)],
    );
    const bisector = unit([0, 0], [-a[1] - b[1], a[0] + b[0]]);
    const miter = Math.max(0.66, Math.abs(bisector[0] * -a[1] + bisector[1] * a[0]));
    const uneven = tier > 1 ? 1 + (((i * 11 + run * 7) % 11) - 5) * 0.016 : 1;
    const baseWidth = (wall.width * uneven) / (2 * miter);
    const topWidth = baseWidth * (tier > 0 ? 0.872 : 0.941);
    const top =
      Math.max(grade(...p) + wall.height, wall.chapter ? F(...p) + 0.338 : -Infinity) +
      (((i * 7 + run * 11) % 13) - 6) * (tier > 1 ? 0.012 : 0.006);
    return [-1, 1].map((s) => {
      const edge = plus(p, bisector, s * baseWidth),
        crown = plus(p, bisector, s * topWidth);
      return { edge: R(edge, grade(...edge) - 0.22), crown: R(crown, top + s * 0.008) };
    });
  });
  for (let i = 1; i < section.length; i++) {
    const [a, b] = section[i - 1],
      [c, d] = section[i],
      tint = (((run * 9 + i * 5) % 15) - 7) * 0.008;
    q(out, 'rubble', [c.edge, a.edge, a.crown, c.crown], tone(limestone, tint));
    q(out, 'rubble', [b.edge, d.edge, d.crown, b.crown], tone(limestone, tint - 0.013));
    top(out, 'worn', [a.crown, b.crown, d.crown, c.crown], tone(coping, tint * 0.86));
  }
  const [start, end] = [section[0], section.at(-1)];
  q(out, 'rubble', [start[0].edge, start[1].edge, start[1].crown, start[0].crown], limestone);
  q(out, 'rubble', [end[1].edge, end[0].edge, end[0].crown, end[1].crown], limestone);
}

function mosaicOutline(count) {
  const m = mosaicRoom;
  const arc = Array.from({ length: count + 1 }, (_, i) => {
    const a = (Math.PI * i) / count;
    return [m.headU + m.radiusU * Math.cos(a), m.apexBase + (m.headV - m.apexBase) * Math.sin(a)];
  });
  return [[m.minU, m.minV], [m.maxU, m.minV], [m.maxU, m.shoulderV], ...arc, [m.minU, m.shoulderV]];
}

function mosaic(out, tier) {
  const m = mosaicRoom;
  const points = mosaicOutline(tier > 1 ? 16 : 8);
  for (let i = 0; i < points.length; i++) {
    const p = points[i],
      r = points[(i + 1) % points.length];
    t(out, 'sand', [[-0.54, F(-0.54, 0.24), 0.24], R(p, F(...p)), R(r, F(...r))], chalk);
    q(
      out,
      'sand',
      [
        R(p, Math.min(grade(...p) - 0.09, F(...p) - 0.035)),
        R(r, Math.min(grade(...r) - 0.09, F(...r) - 0.035)),
        R(r, F(...r)),
        R(p, F(...p)),
      ],
      packing,
    );
  }
  if (tier === 0) return;
  const size = [0, 0.271, 0.112, 0.073][tier],
    between = size * 0.072;
  const width = m.maxU - m.minU;
  for (let j = 0; j < Math.floor((m.headV - m.minV) / size); j++) {
    for (let i = 0; i < Math.floor(width / size); i++) {
      const u = m.minU + size * (i + 0.5),
        v = m.minV + size * (j + 0.5);
      const margin = size * 0.55;
      const x = (u - m.headU) / m.radiusU,
        z = (v - m.apexBase) / (m.headV - m.apexBase);
      if (v > m.shoulderV && (Math.abs(x) > 0.94 || x * x + z * z > 0.91)) continue;
      const a = Math.abs((u + 0.542) / (width * 0.5)),
        b = Math.abs((v + 0.183) / 1.59);
      const diamond = a * 0.989 + b,
        perimeter = Math.min(0.5 + v - m.minV, (1 - a) * 1.651, Math.abs(v - m.shoulderV) + 0.139);
      const band = (e, n, w) => Math.abs(e - n) < w;
      const color =
        perimeter < 0.17
          ? 5
          : perimeter < 0.24
            ? 4
            : band(diamond, 0.668, 0.057) ||
                band(diamond, 0.947, 0.04) ||
                band(diamond, 0.401, 0.038)
              ? 3
              : band(diamond, 0.771, 0.047) || band(diamond, 0.246, 0.035)
                ? 6
                : diamond < 0.225
                  ? (i + j) % 3 === 0
                    ? 7
                    : 2
                  : (i * 7 + j * 3) % 7 < 3
                    ? 1
                    : 2;
      const pick = tone(colors[color], (((i * 17 + j * 11) % 13) - 6) * 0.007);
      const low = u - margin + between,
        high = u + margin - between,
        back = v - margin + between,
        top = v + margin - between;
      const offset = 0.004 + ((i * 3 + j * 7) % 5) * 0.0007;
      q(
        out,
        'tesserae',
        [
          [low, F(low, back) + offset, back],
          [high, F(high, back) + offset, back],
          [high, F(high, top) + offset, top],
          [low, F(low, top) + offset, top],
        ],
        pick,
      );
    }
  }
}

function build(out, tier) {
  for (const [i, wall] of walls.entries()) limestoneRun(out, wall, tier, i);
  mosaic(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
