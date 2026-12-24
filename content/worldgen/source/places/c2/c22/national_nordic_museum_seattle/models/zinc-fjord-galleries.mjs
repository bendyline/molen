import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces = {
  zinc: { graph: 'metal_standing_seam', slot: 'wall', roughness: 0.66, metallic: 0.32 },
  panel: { graph: 'concrete_panel', slot: 'wall', roughness: 0.88, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.73, metallic: 0.24 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.21 },
  cedar: { graph: 'wood_vertical', slot: 'wall', roughness: 0.84, metallic: 0.02 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.27, metallic: 0.13 },
};
const zinc = [0.37, 0.39, 0.42];
const westZinc = [0.32, 0.35, 0.38];
const zincReturn = [0.69, 0.72, 0.71];
const pale = [0.85, 0.86, 0.8];
const panel = [0.5, 0.54, 0.52];
const roof = [0.6, 0.65, 0.62];
const base = [0.56, 0.57, 0.5];
const dark = [0.24, 0.27, 0.25];
const cedar = [0.59, 0.36, 0.21];
const glass = [0.15, 0.29, 0.31];

const footing = -1.58;
export const courtyardNorthOutline = [
  [-54.9,-29.59],[43.6,-30.19],[43.8,-11.84],[-40.43,-11.52],[-41.46,-11.26],[-54.9,-11.54],
];
const northRoofHeights = [10.25,10.9,10.26,11.46,11.48,11.64];

function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function wing(out, points, heights, detail, tint, {
  slot = 'zinc', westCurtain = false, edgeTints = {},
} = {}) {
  const low = points.map(([x, z]) => [x, footing, z]);
  const high = points.map(([x, z], i) => [x, heights[i], z]);
  for (let i = 0; i < low.length; i++) {
    const next = (i + 1) % low.length;
    if (westCurtain && next === 0) {
      westCurtainWall(out, low[next], low[i], high[next], high[i], detail, tint);
      continue;
    }
    const wall = edgeTints[i] ?? tint;
    face(out, slot, [low[next], low[i], high[i], high[next]], wall);
    if (detail > 0) {
      const a = low[i],
        b = low[next];
      const n = normalFor(low[next], low[i], high[i]);
      const span = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const ribCount = Math.max(1, Math.round(span / (detail === 2 ? 1.42 : 3.6)));
      for (let rib = 0; rib < ribCount; rib++) {
        const t = (rib + 0.52) / ribCount;
        const x = a[0] + (b[0] - a[0]) * t + n[0] * 0.023;
        const z = a[2] + (b[2] - a[2]) * t + n[2] * 0.023;
        const y = heights[i] * (1 - t) + heights[next] * t;
        beam(out, 'trim', [x, 0.18, z], [x, y - 0.15, z], 0.043, 0.041, i % 2 === 0 ? wall : panel);
      }
    }
  }
  const roofHeight = ([x,z])=>heights[points.findIndex(p=>p[0]===x&&p[1]===z)];
  if(!out.addCap('roof','palette:#ffffff',points,[],roofHeight,[0,1,0],p=>p,roof)){
    throw new Error('Museum gallery roof plan failed to triangulate');
  }
}

function westCurtainWall(out, lowNorth, lowSouth, highNorth, highSouth, detail, tint) {
  const x = lowNorth[0];
  const glassNorth = -24.5;
  const glassSouth = -12.3;
  const apron = 0.72;
  const head = 9.32;
  const outer = (z) => highNorth[1] + (highSouth[1] - highNorth[1])
    * (z - lowNorth[2]) / (lowSouth[2] - lowNorth[2]);
  const patch = (slot, a, b, bottom, highA, highB, color) => face(
    out, slot, [[x, bottom, a], [x, bottom, b], [x, highB, b], [x, highA, a]], color,
  );
  patch('zinc', lowNorth[2], glassNorth, footing, outer(lowNorth[2]), outer(glassNorth), tint);
  patch('zinc', glassSouth, lowSouth[2], footing, outer(glassSouth), outer(lowSouth[2]), tint);
  patch('base', glassNorth, glassSouth, footing, apron, apron, base);
  patch('glazing', glassNorth, glassSouth, apron, head, head, glass);
  patch('zinc', glassNorth, glassSouth, head, outer(glassNorth), outer(glassSouth), tint);
  if (detail === 0) return;
  const mullion = [0.47, 0.53, 0.51];
  const faceX = x - 0.041;
  const columns = detail === 2 ? 8 : 4;
  for (let column = 0; column <= columns; column++) {
    const z = glassNorth + (glassSouth - glassNorth) * column / columns;
    beam(out, 'trim', [faceX, apron, z], [faceX, head, z], 0.063, 0.07, mullion);
  }
  const rows = detail === 2 ? [0.77, 2.6, 4.43, 6.04, 7.67, 9.27] : [0.77, 4.43, 7.67, 9.27];
  for (const y of rows) {
    // The timber entry framing stands in front of this curtain wall.
    beam(out, 'trim', [faceX - 0.004, y, glassNorth + 0.045],
      [faceX - 0.004, y, glassSouth - 0.045], 0.06, 0.072, mullion);
  }
}

function windows(out, points, count, detail) {
  const [a, b, c, d] = points;
  face(out, 'glazing', points, glass);
  if (detail === 0) return;
  for (let j = 0; j <= count; j++) {
    const t = j / count;
    const lerp = (v0, v1) => v0.map((v, i) => v * (1 - t) + v1[i] * t);
    const lo = lerp(a, b),
      hi = lerp(d, c);
    beam(out, 'trim', lo, hi, 0.063, 0.082, dark);
  }
}

function marketElevation(out, detail) {
  const baseZ = -29.93;
  if (detail === 0) {
    windows(
      out,
      [
        [-17, 0.68, baseZ],
        [-42.8, 0.68, baseZ],
        [-42.8, 4.7, baseZ],
        [-17, 4.7, baseZ],
      ],
      4,
      detail,
    );
    return;
  }
  for (const [a, b] of [
    [-49.0, -35.0],
    [-28.0, -16.4],
    [6.6, 24.9],
    [28.1, 39.4],
  ]) {
    const z = baseZ - (a + 48) * 0.006;
    windows(
      out,
      [
        [b, 0.59, z],
        [a, 0.59, z],
        [a, 4.84, z],
        [b, 4.84, z],
      ],
      detail === 2 ? 11 : 5,
      detail,
    );
    box(out, 'trim', [a - 0.05, 4.79, z - 0.55], [b + 0.05, 5.05, z + 0.06], dark);
  }
}

function galleryFront(out, detail) {
  const westFace = (x) => 10.01 + ((5.59 - 10.01) * (x + 65.37)) / 27.35 + 0.1;
  const a = [-64.9, 0.92, westFace(-64.9)],
    b = [-44.26, 0.92, westFace(-44.26)];
  windows(out, [a, b, [b[0], 7.78, b[2]], [a[0], 7.78, a[2]]], detail === 2 ? 12 : 6, detail);
  beam(out, 'cedar', [a[0] - 0.36, 8.15, a[2]], [b[0] + 0.36, 8.15, b[2]], 1.05, 0.79, cedar);
  const plinth=[[b[0],b[2]-.22],[a[0],a[2]-.22],[a[0],a[2]+.32],[b[0],b[2]+.32]];
  loft(out,'base',[plinth.map(([x,z])=>[x,footing,z]),plinth.map(([x,z])=>[x,.46,z])],base);
  box(out, 'trim', [-68.83, 7.36, -4.8], [-64.46, 7.62, 8.34], dark);
  const gardenFace = (x) => 2.52 + ((-8.17 - 2.52) * (x + 14.31)) / 57.11 + 0.08;
  const left = -13.32,
    right = 12.16;
  windows(
    out,
    [
      [left, 0.52, gardenFace(left)],
      [right, 0.52, gardenFace(right)],
      [right, 7.85, gardenFace(right)],
      [left, 7.85, gardenFace(left)],
    ],
    detail === 2 ? 17 : 8,
    detail,
  );
}

function westEntry(out,detail) {
  const west=-55.71;
  const doorPlane=-54.955;
  const north=-17.65,south=-14.95;
  const threshold=[[west,north],[west,south],[-54.82,south],[-54.82,north]];
  const frontGrade=z=>.658-.031*(z+16.3);
  // Continue the mapped west concrete approach under the sill without a raised lip.
  const run = 2.6;
  const approachX = west - run;
  const approachDrop = 0.19;
  const apron = [[approachX, north], [approachX, south], threshold[1], threshold[0]];
  const perimeter = [...apron.slice(0, 2), ...threshold.slice(1), threshold[0]];
  const top = ([x, z]) => {
    const rise = x < west ? approachDrop * (x - west) / run : .025 * (x - west) / .89;
    return [x, frontGrade(z) + rise, z];
  };
  loft(out, 'base', [
    perimeter.map(([x, z]) => [x, footing, z]),
    perimeter.map(top),
  ], base, { cap: false });
  face(out, 'base', apron.map(top), base);
  face(out, 'base', threshold.map(top), base);
  face(out, 'base', [threshold[3], threshold[2], apron[1], apron[0]].map(([x, z]) => [x, footing, z]), base);

  windows(out,[
    [doorPlane,frontGrade(north)+.051,north],[doorPlane,frontGrade(south)+.051,south],
    [doorPlane,4.46,south],[doorPlane,4.46,north],
  ],detail===2?4:2,detail);
  for(const z of [north-.16,south])
    box(out,'cedar',[-55.12,.70,z],[-54.86,4.68,z+.155],cedar);
  box(out,'cedar',[-55.12,4.44,north-.16],[-54.86,4.68,south+.16],cedar);
}

function build(sink, detail) {
  const out=withFootprintCaps(sink);
  wing(out,courtyardNorthOutline,northRoofHeights,detail,zinc,{ westCurtain: true });
  wing(
    out,
    [
      [-68.93, -11.9],
      [-41.42, -11.29],
      [-38.02, 5.59],
      [-65.37, 10.01],
    ],
    [10.19, 11.26, 9.56, 9.82],
    detail,
    westZinc,
    { edgeTints: { 0: zincReturn } },
  );
  wing(
    out,
    [
      [-21.94, -10.7],
      [-16.51, -11.5],
      [-14.3, 2.57],
      [-19.73, 3.58],
    ],
    [9.75, 9.62, 8.96, 9.16],
    detail,
    panel,
    { slot: 'panel' },
  );
  wing(
    out,
    [
      [-17.42, -12.3],
      [43.7, -13.2],
      [42.8, -8.17],
      [-14.31, 2.52],
    ],
    [10.75, 10.14, 8.65, 9.71],
    detail,
    zinc,
  );
  wing(
    out,
    [
      [42.8, -16.33],
      [53.04, -16.91],
      [53.62, -8.87],
      [42.84, -7.94],
    ],
    [8.76, 8.27, 8.31, 9.1],
    detail,
    panel,
    { slot: 'panel' },
  );
  box(out, 'roof', [-46.17, 10.42, -18.97], [31.85, 11.81, -15.41], roof);
  box(out, 'roof', [-48.01, 11.41, -19.18], [-18.4, 12.17, -15.25], pale);
  marketElevation(out, detail);
  galleryFront(out, detail);
  westEntry(out,detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
