import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { bridgeSurfaces } from '../../../../../../../../packages/worldgen/scripts/city-cable-bridge-mesh.mjs';

export const surfaces = {
  ...bridgeSurfaces,
  deck: { slot: 'trim', graph: 'wood_plain', roughness: 0.92, metallic: 0 },
};

const steel = rgb('a3a8ab');
const coolSteel = rgb('8b9296');
const timber = rgb('b6a294');
const pale = rgb('c1c2be');
const blued = rgb('7f888c');
const spans = [
  [-162.6, 30.2, 5.3, 0.8],
  [-141, 28.6, 4.7, 0.5],
  [-120, 28.9, 4.9, 0.2],
  [-93, 30.4, 5.6, 0.15],
  [-78, 25.9, 5.4, 0.0],
  [-64, 19.6, 5.6, -0.34],
  [-48, 12.6, 9.45, -0.53],
  [-37, 8.5, 6.4, -0.58],
  [-21, 2.1, 5.35, -0.62],
  [-4, -3.4, 5.1, -0.7],
  [19, -7.0, 5.4, -0.68],
  [30, -7.5, 5.45, -0.75],
  [43, -6.8, 11.6, -0.88],
  [55, -3.4, 5.4, -1.08],
  [73, 0.2, 5.1, -1.48],
  [91, 6.0, 6.25, -1.93],
  [108.7, 11.6, 8.2, -2.45],
];
const start = spans[0][0];
const finish = spans.at(-1)[0];
// The valley floor beside the piers is near y = 0; the decks stand high above it.
const low = 28.4;
const high = 34.55;
export const deckStations = spans.map(([x, z, , grade]) => [x, high + grade + 0.25, z]);
export const parkLandings = [
  [-168.1, low + 1.05, 34.9],
  [-173.3, high + 2.16, 21.8],
  [-164, low + 3.05, 66.35],
  [118.5, low + 2, 18.5],
  [129.9, high + 0.63, 8.6],
];
// The ground at each column, from the open terrain; the eastern one stands up on the hillside.
const piers = [
  { x: -117, bottom: 1 },
  { x: -47.2, bottom: 1.9 },
  { x: 43.2, bottom: 14 },
].map((pier) => {
  const height = low + frame(pier.x)[3] - 2.2 - pier.bottom;
  const foot = 2.5 + (height - 11) * 0.08;
  return { ...pier, height, foot, neck: foot * 0.72, reach: height * 0.55 };
});

function frame(x) {
  const index = spans.findIndex(([station]) => x <= station);
  if (index === 0) return spans[0];
  if (index < 0) return spans.at(-1);
  const a = spans[index - 1];
  const b = spans[index];
  const t = (x - a[0]) / (b[0] - a[0]);
  return [x, ...a.slice(1).map((v, j) => v + t * (b[j + 1] - v))];
}

function point(x, y, side = 0) {
  const [, center, half, grade] = frame(x);
  const bend = Math.max(0, (x - 94) / (finish - 94));
  return [x - bend * side * 4.15, y + grade, center + side * half];
}

/** Bottom chord of the truss: it dips where the truss grows out of a tree column. */
function lowerChord(x, side) {
  let dip = 0;
  for (const pier of piers) dip = Math.max(dip, 1 - Math.abs(x - pier.x) / (pier.reach + 9));
  return point(x, low - 0.34 - 1.9 * dip * dip, side);
}

/**
 * Tree column: a ring of straight tubes leans in to a collar at half height, then every tube
 * branches out to the truss.
 */
function treeColumn(out, { x, bottom, foot: wide, neck, reach: spread }, detail) {
  const [, z] = frame(x);
  const tubes = [4, 8, 10][detail];
  const girth = [0.8, 0.58, 0.52][detail];
  const underside = lowerChord(x, 0)[1];
  const waist = bottom + (underside - bottom) * 0.5;
  B(out, 'concrete', x, bottom - 4.6, z, wide * 2 + 2.6, 4.9, wide * 2 + 2.6, pale);
  const collar = [];
  for (let i = 0; i < tubes; i++) {
    const a = ((i + 0.5) / tubes) * Math.PI * 2;
    const c = Math.cos(a),
      s = Math.sin(a);
    const foot = [x + c * wide, bottom, z + s * wide];
    const knee = [x + c * neck, waist, z + s * neck];
    collar.push(knee);
    beam(out, 'steel', foot, knee, girth, girth, coolSteel);
    const reach = Math.max(-0.97, Math.min(0.97, s * 1.35));
    beam(out, 'steel', knee, lowerChord(x + c * spread, reach), girth, girth, steel);
    if (detail === 2) {
      const inner = lowerChord(x + c * spread * 0.48, reach * 0.72);
      beam(out, 'steel', knee, inner, 0.4, 0.4, coolSteel);
    }
  }
  if (detail) beamPath(out, 'steel', collar, 0.34, 0.5, steel, true);
}

function deck(out, upper, seg, detail) {
  const y = upper ? high : low;
  const west = parkLandings[upper ? 1 : 0];
  const east = parkLandings[upper ? 4 : 3];
  const stations = Array.from({ length: seg + 1 }, (_, i) => start + (i * (finish - start)) / seg);
  const approach =
    ([x, top, z], half) =>
    (h, side) => [x, top + h, z + half * side];
  const [eastX, , eastZ] = east;
  const [westX, westY, westZ] = west;
  const nodes = [
    approach(west, upper ? 2.85 : 2.95),
    ...stations.map((x) => {
      if (x >= -142) return (h, side) => point(x, y + 0.25 + h, side);
      const blend = Math.max(0, (-142 - x) / (-142 - westX));
      const [, center, half, grade] = frame(x);
      return approach(
        [
          x,
          y + grade + 0.25 + blend * (westY - y - grade - 0.25),
          center + blend * (westZ - center),
        ],
        half + blend * (2.95 - half),
      );
    }),
    approach(
      [finish + (eastX - finish) * 0.47, y + (upper ? -1.16 : -0.05), 11.6 + (eastZ - 11.6) * 0.52],
      upper ? 3.95 : 3.25,
    ),
    approach(east, 2.65),
  ];
  function panel(points) {
    out.addQuad(
      'deck',
      'palette:#ffffff',
      points,
      normalFor(...points),
      points.map(([x, y, z]) => [x * 0.33, (z + y * 0.22) * 0.66]),
      timber,
    );
  }
  const sections = nodes.map((at) => [at(0, -1), at(-0.57, -1), at(-0.57, 1), at(0, 1)]);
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
      nodes.map((at) => at(0.92, side)),
      0.12,
      0.17,
      pale,
    );
    for (const at of nodes) {
      beam(out, 'trim', at(-0.06, side), at(0.95, side), 0.075, 0.075, blued);
    }
  }
}
function structure(out, detail, low, high) {
  const seg = [7, 15, 54][detail];
  const nodes = Array.from({ length: seg + 1 }, (_, i) => start + (i * (finish - start)) / seg);
  for (const side of [-1, 1]) {
    beamPath(
      out,
      'steel',
      nodes.map((x) => lowerChord(x, side)),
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
      const foot = lowerChord(i % 2 ? a : b, side);
      const head = point(i % 2 ? b : a, high - 0.35, side);
      beam(out, 'steel', foot, head, 0.34, 0.38, steel);
      if (detail === 2)
        beam(
          out,
          'steel',
          lowerChord((a + b) / 2, side),
          point(i % 2 ? a : b, high - 0.35, side),
          0.24,
          0.26,
          coolSteel,
        );
    }
  }
  for (const pier of piers) {
    const { x } = pier;
    const [, , half] = frame(x);
    treeColumn(out, pier, detail);
    if (detail && x > -60) {
      beam(
        out,
        'deck',
        point(x - 7, high + 2.65),
        point(x + 7, high + 2.65),
        half * 1.35,
        0.4,
        timber,
      );
      beam(
        out,
        'steel',
        point(x - 10, high, 0.42),
        point(x + 7, high + 2.65, 0.42),
        2.25,
        0.26,
        timber,
      );
      for (const side of [-1, 1]) {
        beam(
          out,
          'trim',
          point(x - 7, high + 3.71, side * 0.66),
          point(x + 7, high + 3.71, side * 0.66),
          0.12,
          0.12,
          pale,
        );
        // Struts carry the overlook; short posts carry its rail.
        for (const along of [-5.6, 5.6])
          beam(
            out,
            'steel',
            point(x + along * 0.8, high + 0.2, side * 0.5),
            point(x + along, high + 2.5, side * 0.56),
            0.26,
            0.26,
            coolSteel,
          );
        for (const along of detail === 2 ? [-6.9, -2.3, 2.3, 6.9] : [])
          beam(
            out,
            'trim',
            point(x + along, high + 2.8, side * 0.66),
            point(x + along, high + 3.7, side * 0.66),
            0.08,
            0.08,
            blued,
          );
      }
    }
  }
}
function southFork(out, detail) {
  const [x, y, z] = parkLandings[2];
  const track = [
    point(-112, low, 0.42),
    [-132, low + 0.48, 41],
    [-149, low + 1.3, 56.1],
    [-157.3, low + 2.89, 66.35],
    [x, y - 0.25, z],
  ];
  beamPath(out, 'deck', track, 4.9, 0.5, timber);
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

function abutments(out) {
  for (const [x, top, z] of parkLandings) {
    const direction = Math.sign(x);
    B(out, 'concrete', x + direction * 1.8, top - 3.5, z, 5.2, 3.47, 5.2, pale);
  }
}

function build(out, detail) {
  const steps = [6, 16, 35][detail];
  deck(out, false, steps, detail);
  deck(out, true, steps, detail);
  structure(out, detail, low, high);
  southFork(out, detail);
  abutments(out);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
