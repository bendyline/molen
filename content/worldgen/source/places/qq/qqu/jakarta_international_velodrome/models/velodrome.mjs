/**
 * The two membrane half-ovals over a tall seamed band, the raised concourse and its two stairs.
 *
 * The plan follows OpenStreetMap way 29483769 and the stairs its two forecourt paths; levels are read
 * from two Commons photographs of 2021 and 2024. See reference-rights/open-review.md.
 */
import {
  beam,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  membrane: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'matte PVC membrane',
    roughness: 0.87,
    metallic: 0,
  },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.08 },
  brick: { slot: 'wall', graph: 'brick_stack', roughness: 0.91, metallic: 0 },
  podium: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  skin: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'seamed facade membrane',
    roughness: 0.7,
    metallic: 0.08,
  },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.23 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96, metallic: 0 },
};

const white = ['e2e3db', 'dddfda', 'e5e6df', 'e0e2de'].map(rgb);
const ribColor = rgb('c8cbc3');
const eaveColor = rgb('788583');
const skin = ['cfd3d2', 'd6d9d7', 'd2d6d5', 'cbd0cf'].map(rgb);
const seam = rgb('6d7678');
const louver = rgb('dddfdd');
const gold = rgb('c3962f');
const stepColor = rgb('55585a');
const redBrick = ['9b5245', 'a15846', '905145', 'a55e49'].map(rgb);
const mutedGreen = [rgb('6d8253'), rgb('879163')];
const concrete = rgb('a5a298');
const whiteConcrete = rgb('d8d7ca');
const glassColor = rgb('34474c');
const ridgeColor = rgb('b4baba');
/** Concourse floor, 32 risers over the forecourt, and the underside of the band above it. */
const plinthHeight = 5.5;
const bandFoot = 9.2;
const roofRadius = 80;
const foot = -2.2;
const planScale = [61.1 / roofRadius, 53.6 / 43.5];
const stationSets = {
  skyline: [-80, -73, -59, -40, -20, 0, 20, 40, 59, 73, 80],
  district: [-80, -78, -72, -64, -48, -36, -24, -12, 0, 12, 24, 36, 48, 64, 72, 78, 80],
  street: [
    -80, -78, -75, -72, -64, -56, -48, -40, -32, -24, -16, -8, 0, 8, 16, 24, 32, 40, 48, 56, 64, 72,
    75, 78, 80,
  ],
};
stationSets.closeup = stationSets.street;
const profileSets = {
  skyline: [0, 0.18, 0.62, 1],
  district: [0, 0.18, 0.42, 0.67, 0.88, 1],
  street: [0, 0.07, 0.18, 0.39, 0.58, 0.74, 0.88, 0.96, 1],
  closeup: [0, 0.035, 0.1, 0.18, 0.31, 0.44, 0.57, 0.7, 0.82, 0.91, 0.97, 1],
};
const mix = (a, b, t) => a.map((p, axis) => p + (b[axis] - p) * t);
const tint = (colors, i) => colors[i % colors.length];
const atY = (p, y) => [p[0], y, p[2]];

function face(out, slot, a, b, c, d, color) {
  if (b.some((value, axis) => value !== c[axis])) tri(out, slot, a, b, c, color);
  if (a.some((value, axis) => value !== d[axis])) tri(out, slot, a, c, d, color);
}

function surveyedShell(out) {
  const [width, depth] = planScale;
  const fit = ([x, y, z]) => [x * width, y, z * depth];
  const normal = ([x, y, z]) => normalize([x / width, y, z / depth]);
  return {
    addTriangle(slot, ref, points, n, uv, color) {
      out.addTriangle(slot, ref, points.map(fit), normal(n), uv, color);
    },
    addQuad(slot, ref, points, n, uv, color) {
      out.addQuad(slot, ref, points.map(fit), normal(n), uv, color);
    },
    addConvexPolygon(slot, ref, points, n, uv, color) {
      out.addConvexPolygon(slot, ref, points.map(fit), normal(n), uv, color);
    },
  };
}

function roofPoint(x, side, q) {
  const axial = x / roofRadius;
  const end = Math.sqrt(1 - axial * axial);
  const halfWidth = 43.5 * end * (1 + 0.2 * axial * axial);
  const eave = 16.4 + 2.6 * end;
  const rise = side === -1 ? 6.2 : 5.8;
  // Each PVC half arches from a low seam to its crown and returns to its individual eave.
  // It stays flat enough to hide behind the band from the forecourt, as in the 2021 photograph.
  const arch = Math.max(0, Math.cos((Math.abs(q - 0.18) * Math.PI) / 1.64)) ** 1.5;
  return [x, eave + rise * end * arch, side * halfWidth * (0.016 + 0.984 * q)];
}

function roof(out, stations, profile, level) {
  for (let i = 0; i < stations.length - 1; i++) {
    const x0 = stations[i];
    const x1 = stations[i + 1];
    const north0 = roofPoint(x0, -1, 0);
    const north1 = roofPoint(x1, -1, 0);
    const south0 = roofPoint(x0, 1, 0);
    const south1 = roofPoint(x1, 1, 0);
    face(out, 'edge', south0, south1, north1, north0, ridgeColor);
    for (const side of [-1, 1]) {
      for (let k = 0; k < profile.length - 1; k++) {
        const q0 = profile[k];
        const q1 = profile[k + 1];
        const a = roofPoint(x0, side, q0);
        const b = roofPoint(x1, side, q0);
        const c = roofPoint(x1, side, q1);
        const d = roofPoint(x0, side, q1);
        const color = tint(white, side < 0 ? i + 1 : i);
        if (side < 0) face(out, 'membrane', a, b, c, d, color);
        else face(out, 'membrane', d, c, b, a, color);
        if (
          (level === 'street' || level === 'closeup') &&
          x0 > -roofRadius &&
          x0 < roofRadius &&
          x0 % 8 === 0
        ) {
          beam(out, 'edge', atY(a, a[1] + 0.01), atY(d, d[1] + 0.01), 0.08, 0.045, ribColor);
        }
      }
    }
  }
}

function elevation(out, a, b, entry, undercroft, level, index) {
  const fine = level === 'street' || level === 'closeup';
  const [nx, nz] = [a[2] - b[2], b[0] - a[0]];
  const length = Math.hypot(nx, nz);
  const p = (u, y, offset = 0) => {
    const at = mix(a, b, u);
    return [at[0] + (nx / length) * offset, y, at[2] + (nz / length) * offset];
  };
  const panel = (slot, u0, u1, y0, y1, color, offset = 0) =>
    face(
      out,
      slot,
      p(u0, y0, offset),
      p(u1, y0, offset),
      p(u1, y1, offset),
      p(u0, y1, offset),
      color,
    );

  panel('podium', 0, 1, foot, 0.35, concrete);
  if (undercroft) panel('glass', 0, 1, 0.35, plinthHeight, glassColor);
  else {
    panel('brick', 0, 1, 0.35, 2.5, tint(redBrick, index));
    panel('podium', 0, 1, 2.5, plinthHeight, whiteConcrete);
  }
  // The concourse wall stands back under the band: dark glass at the entrances, white louvers elsewhere.
  const inset = -0.8;
  const level3 = plinthHeight + 0.3;
  panel('edge', 0, 1, plinthHeight, level3, whiteConcrete);
  const flat = (y) => face(out, 'edge', p(0, y, inset), p(1, y, inset), p(1, y), p(0, y), louver);
  flat(level3);
  flat(bandFoot);
  panel(entry ? 'glass' : 'edge', 0, 1, level3, bandFoot, entry ? glassColor : louver, inset);
  if (fine && !entry)
    for (let k = 1; k < 5; k++) {
      const y = level3 + ((bandFoot - level3) * k) / 5;
      beam(out, 'edge', p(0, y, inset + 0.05), p(1, y, inset + 0.05), 0.07, 0.1, eaveColor);
    }
  const columns = fine ? Math.max(1, Math.round(length / 2.05)) : 1;
  for (let i = 0; i < columns; i++) {
    const left = i / columns;
    const right = (i + 1) / columns;
    const topLeft = mix(a, b, left);
    const topRight = mix(a, b, right);
    face(
      out,
      'skin',
      p(left, bandFoot),
      p(right, bandFoot),
      topRight,
      topLeft,
      tint(skin, fine ? index + i : index),
    );
    if (!fine) continue;
    beam(out, 'edge', p(left, bandFoot, 0.05), p(left, topLeft[1], 0.05), 0.12, 0.1, seam);
    if (entry && i === 0)
      beam(out, 'edge', p(left, level3, -0.2), p(left, bandFoot, -0.2), 0.26, 0.26, whiteConcrete);
  }
  // Terracotta triangles over the white upper podium.
  const teeth = undercroft ? 0 : Math.max(1, Math.round(length / (fine ? 3 : 6)));
  for (let i = 0; i < teeth; i++)
    tri(
      out,
      'brick',
      p(i / teeth, 2.5, 0.04),
      p((i + 1) / teeth, 2.5, 0.04),
      p((i + 0.5) / teeth, 4.9, 0.04),
      tint(redBrick, index + i),
    );
  if (fine) beam(out, 'edge', a, b, 0.17, 0.21, eaveColor);
}

function shellWalls(out, stations, level) {
  for (let i = 0; i < stations.length - 1; i++) {
    const x0 = stations[i];
    const x1 = stations[i + 1];
    const reach = Math.max(-x0, x1);
    elevation(out, roofPoint(x0, 1, 1), roofPoint(x1, 1, 1), reach <= 40, reach <= 32, level, i);
    elevation(out, roofPoint(x1, -1, 1), roofPoint(x0, -1, 1), false, false, level, i + 2);
  }
}

/** Stroke letters of the gold sign, on a unit square. */
const strokes = {
  A: [
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
    [
      [0.2, 0.36],
      [0.8, 0.36],
    ],
  ],
  D: [
    [
      [0, 0],
      [0, 1],
      [0.6, 1],
      [1, 0.7],
      [1, 0.3],
      [0.6, 0],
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
      [0, 0.52],
      [0.8, 0.52],
    ],
  ],
  I: [
    [
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  J: [
    [
      [0.8, 1],
      [0.8, 0.2],
      [0.5, 0],
      [0.1, 0.12],
    ],
  ],
  K: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [1, 1],
      [0, 0.42],
      [1, 0],
    ],
  ],
  L: [
    [
      [0, 1],
      [0, 0],
      [1, 0],
    ],
  ],
  M: [
    [
      [0, 0],
      [0, 1],
      [0.5, 0.35],
      [1, 1],
      [1, 0],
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
      [0.3, 0],
      [0, 0.3],
      [0, 0.7],
      [0.3, 1],
      [0.7, 1],
      [1, 0.7],
      [1, 0.3],
      [0.7, 0],
      [0.3, 0],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.8, 1],
      [1, 0.78],
      [0.8, 0.5],
      [0, 0.5],
    ],
    [
      [0.5, 0.5],
      [1, 0],
    ],
  ],
  T: [
    [
      [0, 1],
      [1, 1],
    ],
    [
      [0.5, 1],
      [0.5, 0],
    ],
  ],
  V: [
    [
      [0, 1],
      [0.5, 0],
      [1, 1],
    ],
  ],
};

/** The hall's name along the foot of the band, each letter square to the curve behind it. */
function sign(out) {
  const text = 'JAKARTA INTERNATIONAL VELODROME';
  const pitch = 1.76;
  const wall = (x) => {
    const [px, , pz] = roofPoint(x / planScale[0], 1, 1);
    return [px * planScale[0], pz * planScale[1]];
  };
  for (const [i, letter] of [...text].entries()) {
    const x = (i - (text.length - 1) / 2) * pitch;
    const [a, b] = [wall(x - 0.6), wall(x + 0.6)];
    const lift = 0.55 / Math.hypot(b[0] - a[0], b[1] - a[1]);
    const at = ([u, v]) => [
      a[0] + (b[0] - a[0]) * u - (b[1] - a[1]) * lift,
      9.5 + 2.4 * v,
      a[1] + (b[1] - a[1]) * u + (b[0] - a[0]) * lift,
    ];
    for (const line of strokes[letter] ?? [])
      for (let k = 1; k < line.length; k++)
        beam(out, 'edge', at(line[k - 1]), at(line[k]), 0.36, 0.2, gold);
  }
}

function approach(out, level) {
  const fine = level === 'street' || level === 'closeup';
  const front = 59;
  const deck = plinthHeight;
  abox(out, 'podium', [-28.6, deck - 0.55, 49], [28.6, deck, front], whiteConcrete);
  abox(out, 'podium', [-18.4, deck, front - 0.3], [18.4, deck + 1.1, front], whiteConcrete);
  for (const x of [-6.4, 0, 6.4])
    abox(
      out,
      'podium',
      [x - 0.35, foot, front - 1.1],
      [x + 0.35, deck - 0.5, front - 0.4],
      whiteConcrete,
    );

  // Each stair runs along its mapped path: from the concourse at x = 23.6 outward to the forecourt.
  // The east one is shorter and narrower, which keeps its foot off the mapped service road.
  for (const [side, dx, dz, toe, run, half, rest] of [
    [-1, -0.3, 0.954, 0.2, 17, 4.5, 1.3],
    [1, 0.215, 0.977, 1.9, 11.5, 3.8, 0.9],
  ]) {
    const at = (u, v, y) => [side * 23.6 + dz * u + dx * v, y, front - dx * u + dz * v];
    const block = (u0, u1, v0, v1, top, slot, color) => {
      const low = [at(u0, v0, foot), at(u1, v0, foot), at(u1, v1, foot), at(u0, v1, foot)];
      const high = low.map((q) => atY(q, top));
      face(out, slot, high[3], high[2], high[1], high[0], color);
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4;
        face(out, slot, low[n], low[k], high[k], high[n], color);
      }
    };
    // Flights of equal risers with a landing after each.
    const [flights, risers] = {
      skyline: [1, 4],
      district: [2, 4],
      street: [5, 4],
      closeup: [5, 6],
    }[level];
    const landing = flights > 1 ? rest : 0;
    const tread = (run - landing * (flights - 1)) / (flights * risers);
    const count = flights * risers;
    const start = (i) => i * tread + Math.floor(i / risers) * landing;
    const profile = [];
    for (let i = 0; i < count; i++) {
      const y = deck - ((deck - toe) * (i + 1)) / (count + 1);
      const end = i + 1 === count ? run : start(i + 1);
      block(-half, half, i ? start(i) : -1.2, end, y, 'podium', stepColor);
      profile.push([start(i), y], [end, y]);
    }
    const slope = (v) => deck - ((deck - toe - 0.25) * v) / run;
    for (const u of [-half - 0.35, half]) {
      const ring = [at(u, 0, foot), at(u, run, foot), at(u, run, slope(run)), at(u, 0, slope(0))];
      const far = ring.map((_, k) => at(u + 0.35, k === 1 || k === 2 ? run : 0, ring[k][1]));
      face(out, 'podium', ring[0], ring[1], ring[2], ring[3], whiteConcrete);
      face(out, 'podium', far[1], far[0], far[3], far[2], whiteConcrete);
      face(out, 'podium', ring[3], ring[2], far[2], far[3], whiteConcrete);
      face(out, 'podium', ring[1], far[1], far[2], ring[2], whiteConcrete);
    }
    if (fine)
      for (const u of [-half + 0.25, 0, half - 0.25]) {
        for (let k = 0; k + 1 < profile.length; k += 2) {
          const [v0, y0] = profile[k];
          const [v1] = profile[k + 1];
          if (k % 8 === 0)
            beam(
              out,
              'edge',
              at(u, v0 + 0.1, y0),
              at(u, v0 + 0.1, y0 + 1),
              0.08,
              0.08,
              whiteConcrete,
            );
          const next = profile[k + 2] ?? [run, profile[k + 1][1]];
          if (next[0] > v0)
            beam(
              out,
              'edge',
              at(u, v0, y0 + 1),
              at(u, next[0], next[1] + 1),
              0.09,
              0.09,
              whiteConcrete,
            );
          if (k + 2 >= profile.length)
            beam(
              out,
              'edge',
              at(u, v1 - 0.1, y0),
              at(u, v1 - 0.1, y0 + 1),
              0.08,
              0.08,
              whiteConcrete,
            );
        }
      }

    // White retaining wall beside the lower forecourt, with a lawn sloping between it and the stair.
    const wallX = side * 12.8;
    const footY = toe + 0.75;
    const wallTop = [
      [wallX, deck + 0.3, front],
      [wallX, footY + 0.3, front + 15],
    ];
    const outside = wallTop.map(([x, y, z]) => [x + side * 0.4, y, z]);
    for (const line of [wallTop, outside])
      face(out, 'podium', atY(line[0], foot), atY(line[1], foot), line[1], line[0], whiteConcrete);
    face(out, 'podium', wallTop[0], wallTop[1], outside[1], outside[0], whiteConcrete);
    face(
      out,
      'podium',
      atY(wallTop[1], foot),
      atY(outside[1], foot),
      outside[1],
      wallTop[1],
      whiteConcrete,
    );
    const near = side < 0 ? half + 0.35 : -half - 0.35;
    const inner = [
      [wallX + side * 0.4, deck - 0.1, front],
      [wallX + side * 0.4, footY, front + 15],
      at(near, run, toe + 0.15),
      at(near, 0, deck - 0.1),
      [at(near, 0, 0)[0], deck - 0.1, front - 0.05],
    ];
    // Outer lawn: from the stair and the end of the deck down to the foot of the podium.
    const outer = [
      at(-near, 0, deck - 0.1),
      at(-near, run, toe + 0.15),
      [side * 42, Math.min(toe, 1.5), 52],
      [side * 42, Math.min(toe, 1.5), 42],
      [side * 28.6, deck - 0.1, 49.6],
    ];
    for (const lawn of [inner, outer]) {
      for (let k = 1; k + 1 < lawn.length; k++)
        tri(out, 'lawn', lawn[0], lawn[k], lawn[k + 1], mutedGreen[0]);
      const [a, b] = [lawn[1], lawn[2]];
      face(out, 'podium', atY(a, foot), atY(b, foot), b, a, concrete);
      if (lawn === outer)
        face(out, 'podium', atY(lawn[2], foot), atY(lawn[3], foot), lawn[3], lawn[2], concrete);
    }
  }
}

function build(out, level) {
  const stations = stationSets[level];
  const shell = surveyedShell(out);
  roof(shell, stations, profileSets[level], level);
  shellWalls(shell, stations, level);
  if (level === 'street' || level === 'closeup') sign(out);
  approach(out, level);
}

export const buildSkyline = outward((out) => build(out, 'skyline'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildStreet = outward((out) => build(out, 'street'));
export const buildCloseup = outward((out) => build(out, 'closeup'));
