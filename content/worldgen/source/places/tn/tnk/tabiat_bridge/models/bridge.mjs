import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

const steel = rgb('805346');
const coolSteel = rgb('7c6a5a');
const timber = rgb('c1966e');
const pale = rgb('aab0a4');
const blued = rgb('637f77');
const towers = [-87, -4, 79];

function center(x) {
  return 9 * Math.sin(x * 0.022) - 4 * Math.sin(x * 0.011);
}
function half(x) {
  return 3.9 + 3.9 * Math.max(...towers.map((v) => Math.exp(-Math.pow((x - v) / 22, 2))));
}
function grade(x) {
  return 0.95 * Math.sin(x * 0.022) - 0.004 * x;
}
function point(x, y, side = 0) {
  return [x, y + grade(x), center(x) + side * half(x)];
}

function deck(out, y, seg, detail) {
  const x0 = -133,
    x1 = 133;
  const nodes = Array.from({ length: seg + 1 }, (_, i) => x0 + (i * (x1 - x0)) / seg);
  function panel(points) {
    out.addQuad(
      'deck',
      'palette:#ffffff',
      points,
      normalFor(...points),
      points.map(([x, y, z]) => [x + z, y]),
      timber,
    );
  }
  const sections = nodes.map((x) => [
    point(x, y + 0.25, -1),
    point(x, y - 0.32, -1),
    point(x, y - 0.32, 1),
    point(x, y + 0.25, 1),
  ]);
  for (let i = 1; i < sections.length; i++) {
    const start = sections[i - 1],
      end = sections[i];
    for (let j = 0; j < 4; j++) {
      const next = (j + 1) % 4;
      panel([start[j], end[j], end[next], start[next]]);
    }
  }
  panel(sections[0]);
  panel([...sections.at(-1)].reverse());
  if (!detail) return;
  for (const side of [-1, 1]) {
    beamPath(
      out,
      'trim',
      nodes.map((x) => point(x, y + 1.15, side)),
      0.12,
      0.17,
      pale,
    );
    for (const x of nodes) {
      beam(out, 'trim', point(x, y + 0.18, side), point(x, y + 1.17, side), 0.075, 0.075, blued);
    }
  }
}
function structure(out, detail) {
  const seg = [8, 17, 28][detail];
  const nodes = Array.from({ length: seg + 1 }, (_, i) => -133 + (i * 266) / seg);
  const low = 11.1,
    high = 17.5;
  for (const side of [-1, 1]) {
    beamPath(
      out,
      'steel',
      nodes.map((x) => point(x, low - 0.34, side)),
      0.38,
      0.39,
      steel,
    );
    beamPath(
      out,
      'steel',
      nodes.map((x) => point(x, high - 0.35, side)),
      0.35,
      0.39,
      steel,
    );
    for (let i = 1; i < nodes.length; i++) {
      const a = nodes[i - 1],
        b = nodes[i];
      const y0 = i % 2 ? low : high;
      const y1 = i % 2 ? high : low;
      beam(out, 'steel', point(a, y0, side), point(b, y1, side), 0.32, 0.36, steel);
      if (detail === 2)
        beam(
          out,
          'steel',
          point((a + b) / 2, low, side),
          point(b, high, side),
          0.19,
          0.21,
          coolSteel,
        );
    }
  }
  for (let i = 0; i < towers.length; i++) {
    const x = towers[i],
      z = center(x);
    const y = [3.8, 5.1, 4.1][i];
    B(out, 'concrete', x, -6, z, 5.25, 6, 4.7, pale);
    beam(out, 'steel', [x, -0.9, z], [x, y, z], 1.3, 1.42, coolSteel);
    for (const sx of [-1, 1])
      for (const side of [-1, 1]) {
        beam(
          out,
          'steel',
          [x, y - 0.28, z],
          point(x + sx * 13, low + 0.2, side * 0.88),
          1.08,
          1.38,
          steel,
        );
        if (detail)
          beam(
            out,
            'steel',
            [x, y + 1.4, z],
            point(x + sx * 8, high - 0.27, side * 0.79),
            0.6,
            0.65,
            coolSteel,
          );
      }
    if (detail) {
      beam(
        out,
        'deck',
        point(x - 7, high + 3.1),
        point(x + 7, high + 3.1),
        half(x) * 1.45,
        0.4,
        timber,
      );
      beam(
        out,
        'steel',
        point(x - 10, high, 0.42),
        point(x + 7, high + 3.1, 0.42),
        2.25,
        0.26,
        timber,
      );
      for (const side of [-1, 1])
        beam(
          out,
          'trim',
          point(x - 7, high + 4.21, side * 0.72),
          point(x + 7, high + 4.21, side * 0.72),
          0.12,
          0.12,
          pale,
        );
    }
  }
}
function branches(out, detail) {
  const tracks = [
    [
      [-113, 11.0, center(-113) + half(-113) * 0.62],
      [-131, 10.4, center(-131) + 9.5],
      [-148, 8.8, center(-131) + 17],
    ],
    [
      [-114, 17.45, center(-114) - half(-114) * 0.72],
      [-131, 16.8, center(-131) - 8],
      [-145, 15.7, center(-131) - 15.8],
    ],
  ];
  for (const track of tracks) {
    beamPath(out, 'deck', track, 3.75, 0.5, timber);
    if (detail)
      for (const side of [-1, 1])
        beamPath(
          out,
          'trim',
          track.map(([x, y, z]) => [x, y + 1.15, z + side * 1.8]),
          0.11,
          0.12,
          pale,
        );
  }
}
function build(out, detail) {
  const steps = [7, 15, 27][detail];
  deck(out, 11.1, steps, detail);
  deck(out, 17.5, steps, detail);
  structure(out, detail);
  branches(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
