import approachFit from './approach-fit.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.62, metallic: 0.08 },
  fascia: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.1 },
  glass: {
    localRef: 'palette:#26302f',
    name: 'dark curtain wall',
    slot: 'window',
    roughness: 0.24,
    metallic: 0.15,
    baseColorFactor: [1, 1, 1, 1],
  },
  columns: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.05 },
  paving: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.89, metallic: 0 },
};
const C = {
  wall: [0.72, 0.68, 0.58],
  roof: [0.84, 0.82, 0.74],
  white: [0.86, 0.87, 0.85],
  fascia: [0.2, 0.215, 0.19],
  rib: [0.13, 0.14, 0.125],
  shadow: [0.2, 0.21, 0.2],
  glass: [0.03, 0.041, 0.039],
  glassLight: [0.052, 0.066, 0.062],
  frame: [0.045, 0.05, 0.05],
  red: [0.25, 0.028, 0.034],
  sign: [0.01, 0.013, 0.027],
  gold: [0.62, 0.42, 0.12],
  green: [0.05, 0.27, 0.14],
  paving: [0.62, 0.58, 0.51],
};
const threshold = 1.42;
const foundation = -4.4;
// Two photographs of July 2026, fitted together over the mapped plan of 72 by 158 m, give the
// heights and depths of the front: crown 17.9 m, eave about 9.4 m, a first pair of columns 13.5 m
// behind the arch and more at 18.4 m steps along both sides. The rear is assumed to match.
const halfWidth = 36;
const halfLength = 79;
const crown = 17.9;
const edgeFront = 9.1;
const edgeRear = 10.2;
const eave = 0.42;
const kink = 24;
const archRise = 3.4;
const wallX = 19.5;
const wallZ = 62;
const columnX = 22;
const columnZ = 65.5;
const columnStep = 18.4;

/** A flat face wound so that it looks toward `look`. */
function face(out, role, points, look, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const away = n[0] * look[0] + n[1] * look[1] + n[2] * look[2] < 0;
  quad(out, role, away ? points.toReversed() : points, away ? n.map((v) => -v) : n, color);
}
function sheet(out, role, points, color) {
  quad(out, role, points, normalFor(points[0], points[1], points[2]), color);
}
const edge = (z) => edgeFront + ((halfLength - z) / (2 * halfLength)) * (edgeRear - edgeFront);
/** Top of the vault. */
function roofTop(x, z) {
  const low = edge(z) + eave;
  return low + (crown - low) * (1 - (x / halfWidth) ** 2);
}
/** Underside: level at both sides, arched over the hall. */
function soffit(x, z) {
  const u = Math.abs(x) / kink;
  return edge(z) + (u < 1 ? archRise * (1 - u * u) : 0);
}
/** Cuts across the roof, with one on the kink of the soffit. */
function across(detail) {
  const [inner, outer] = [
    [2, 1],
    [4, 2],
    [6, 3],
    [8, 4],
  ][detail];
  const half = [
    ...Array.from({ length: inner + 1 }, (_, i) => (kink * i) / inner),
    ...Array.from({ length: outer }, (_, i) => kink + ((halfWidth - kink) * (i + 1)) / outer),
  ];
  return [
    ...half
      .slice(1)
      .toReversed()
      .map((x) => -x),
    ...half,
  ];
}
function roof(out, detail) {
  const xs = across(detail);
  for (let i = 1; i < xs.length; i++) {
    const [a, b] = [xs[i - 1], xs[i]];
    const skin = (height, z0, z1) => [
      [a, height(a, z0), z0],
      [a, height(a, z1), z1],
      [b, height(b, z1), z1],
      [b, height(b, z0), z0],
    ];
    face(out, 'roof', skin(roofTop, -halfLength, halfLength), [0, 1, 0], C.roof);
    // The underside shows outside the walls only.
    if (Math.max(Math.abs(a), Math.abs(b)) > wallX)
      face(out, 'fascia', skin(soffit, -halfLength, halfLength), [0, -1, 0], C.shadow);
    else
      for (const side of [-1, 1])
        face(
          out,
          'fascia',
          skin(soffit, side * (wallZ - 0.2), side * halfLength),
          [0, -1, 0],
          C.shadow,
        );
    // The ribbed crescent at either end, and its white edge.
    for (const side of [-1, 1]) {
      const z = side * halfLength;
      const look = [0, 0, side];
      face(
        out,
        'fascia',
        [
          [a, soffit(a, z), z],
          [b, soffit(b, z), z],
          [b, roofTop(b, z), z],
          [a, roofTop(a, z), z],
        ],
        look,
        C.fascia,
      );
      const lip = (x, y, reach) => [x, roofTop(x, z) + y, z + side * reach];
      const band = (p, q, way) =>
        face(out, 'fascia', [lip(a, ...p), lip(b, ...p), lip(b, ...q), lip(a, ...q)], way, C.white);
      band([-eave, 0.3], [0.1, 0.3], look);
      band([0.1, -0.5], [0.1, 0.3], [0, 1, 0]);
      if (detail > 0) band([-eave, 0], [-eave, 0.3], [0, -1, 0]);
    }
  }
  for (const side of [-1, 1]) {
    const x = side * halfWidth;
    const at = (z, y) => [x, edge(z) + y, z];
    const [f, r] = [halfLength, -halfLength];
    face(out, 'fascia', [at(r, 0), at(f, 0), at(f, eave), at(r, eave)], [side, 0, 0], C.white);
  }
  if (detail > 1) {
    const pitch = detail === 3 ? 1 : 2;
    const z = halfLength;
    for (let x = -33; x < 33.1; x += pitch) {
      const [low, high] = [soffit(x, z) + 0.05, roofTop(x, z) - eave - 0.05];
      if (high - low > 0.3)
        box(out, 'fascia', [x - 0.1, low, z - 0.02], [x + 0.1, high, z + 0.09], C.rib);
    }
  }
  if (detail > 0) emblem(out, detail);
}
/** The arms on the fascia: white supporters, a red eagle, a black shield and a green ground. */
function emblem(out, detail) {
  const [x, y, z] = [-6, 15.2, halfLength + 0.13];
  if (detail === 1) {
    box(out, 'fascia', [x - 1.4, y - 1, z - 0.1], [x + 1.4, y + 1, z + 0.08], C.white);
    return;
  }
  for (const side of [-1, 1]) {
    const [a, b] = [x + side * 0.42, x + side * 1.45].sort((p, q) => p - q);
    box(out, 'fascia', [a, y - 0.75, z - 0.1], [b, y + 0.6, z + 0.08], C.white);
  }
  box(out, 'fascia', [x - 0.5, y - 0.6, z - 0.1], [x + 0.5, y + 0.45, z + 0.12], C.sign);
  box(out, 'columns', [x - 0.75, y + 0.5, z - 0.1], [x + 0.75, y + 1.2, z + 0.16], C.red);
  box(out, 'fascia', [x - 1.25, y - 1.1, z - 0.1], [x + 1.25, y - 0.68, z + 0.16], C.green);
}
/** Dark curtain walls on a plain foot, set back under the roof. */
function walls(out, detail) {
  const foot = 2.3;
  for (const side of [-1, 1]) {
    const x = side * wallX;
    const strip = (low, high, role, color) =>
      face(
        out,
        role,
        [
          [x, low(-wallZ), -wallZ],
          [x, low(wallZ), wallZ],
          [x, high(wallZ), wallZ],
          [x, high(-wallZ), -wallZ],
        ],
        [side, 0, 0],
        color,
      );
    strip(
      () => foundation,
      () => foot,
      'wall',
      C.wall,
    );
    strip(
      () => foot,
      (z) => soffit(x, z) + 0.05,
      'glass',
      C.glass,
    );
    if (detail === 0) continue;
    const count = [0, 12, 22, 44][detail];
    const [a, b] = [x - 0.04 * side, x + 0.14 * side].sort((p, q) => p - q);
    for (let i = 0; i <= count; i++) {
      const z = -wallZ + 0.4 + ((2 * wallZ - 0.8) * i) / count;
      box(out, 'fascia', [a, foot, z - 0.07], [b, soffit(x, z) - 0.02, z + 0.07], C.frame);
    }
    for (const y of detail > 1 ? [5, 7.7] : [6.4])
      box(out, 'fascia', [a, y - 0.07, -wallZ + 0.1], [b - 0.03, y + 0.07, wallZ - 0.1], C.frame);
  }
  const xs = [-wallX, ...across(detail).filter((x) => Math.abs(x) < wallX - 0.2), wallX];
  for (const side of [-1, 1]) {
    const z = side * wallZ;
    for (let i = 1; i < xs.length; i++) {
      const [a, b] = [xs[i - 1], xs[i]];
      const strip = (low, high, role, color) =>
        face(
          out,
          role,
          [
            [a, low(a), z],
            [b, low(b), z],
            [b, high(b), z],
            [a, high(a), z],
          ],
          [0, 0, side],
          color,
        );
      strip(
        () => foundation,
        () => threshold,
        'wall',
        C.wall,
      );
      strip(
        () => threshold,
        (x) => soffit(x, z) + 0.05,
        'glass',
        i % 2 ? C.glass : C.glassLight,
      );
    }
    if (detail === 0) continue;
    const pitch = wallX / [0, 3, 7, 13][detail];
    const [a, b] = [z - 0.05 * side, z + 0.12 * side].sort((p, q) => p - q);
    for (let x = -wallX + pitch; x < wallX - 0.1; x += pitch)
      box(out, 'fascia', [x - 0.05, threshold, a], [x + 0.05, soffit(x, z) - 0.02, b], C.frame);
    for (const y of detail > 1 ? [3.6, 5.8, 8, 10.2] : [6.4])
      box(out, 'fascia', [-wallX + 0.1, y - 0.06, a], [wallX - 0.1, y + 0.06, b - 0.03], C.frame);
  }
  nameBoard(out, detail);
}
// Letters as strokes on a grid three wide and five high: pairs of digits are points.
const strokes = {
  A: ['00053530', '0333'],
  B: ['0005353000', '0333'],
  C: ['35050030'],
  D: ['00052534312000'],
  E: ['35050030', '0323'],
  F: ['350500', '0323'],
  H: ['0005', '3035', '0333'],
  I: ['1015'],
  L: ['050030'],
  M: ['0005133530'],
  N: ['00053035'],
  O: ['0005353000'],
  R: ['00053533', '0333', '1330'],
  T: ['0535', '1510'],
  U: ['05003035'],
};
function lettering(out, text, y, height, pitch) {
  const z = wallZ + 0.46;
  const wide = pitch * 0.62;
  for (const [i, letter] of [...text].entries()) {
    const x0 = (i - text.length / 2) * pitch;
    for (const line of strokes[letter] ?? []) {
      const at = (k) => [x0 + (Number(line[k]) / 3) * wide, y + (Number(line[k + 1]) / 5) * height];
      for (let k = 2; k < line.length; k += 2) {
        const [p, q] = [at(k - 2), at(k)];
        const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (length < 1e-6) continue;
        const [u, v] = [((q[1] - p[1]) / length) * 0.07, (-(q[0] - p[0]) / length) * 0.07];
        face(
          out,
          'fascia',
          [
            [p[0] - u, p[1] - v, z],
            [q[0] - u, q[1] - v, z],
            [q[0] + u, q[1] + v, z],
            [p[0] + u, p[1] + v, z],
          ],
          [0, 0, 1],
          C.gold,
        );
      }
    }
  }
}
/** The name over the entrance: two lines of gold letters on near black. */
function nameBoard(out, detail) {
  box(out, 'fascia', [-9.2, 5.1, wallZ - 0.02], [9.2, 7.6, wallZ + 0.4], C.sign);
  if (detail > 1) {
    lettering(out, 'BOLA AHMED TINUBU', 6.55, 0.68, 0.56);
    lettering(out, 'INTERNATIONAL CONFERENCE CENTRE', 5.5, 0.68, 0.56);
  } else if (detail === 1) {
    for (const [y, half] of [
      [6.75, 4.4],
      [5.7, 8.3],
    ])
      box(out, 'fascia', [-half, y, wallZ + 0.3], [half, y + 0.34, wallZ + 0.46], C.gold);
  }
}
/** Thick red columns stand clear of the walls and carry the roof along both sides. */
function columns(out, detail) {
  for (const side of [-1, 1])
    for (let z = columnZ; z > -columnZ - 1; z -= columnStep)
      tube(
        out,
        'columns',
        [side * columnX, foundation, z],
        [side * columnX, soffit(columnX, z) + 0.08, z],
        0.75,
        C.red,
        [5, 8, 12, 16][detail],
      );
}
function stairs(out, detail) {
  const { frontStairToe, frontStairToeZ, arrivalWalkX, arrivalWalk } = approachFit;
  const start = 72.2;
  box(out, 'paving', [-18.8, foundation, wallZ - 0.4], [18.8, threshold, start + 0.025], C.paving);
  const stationCount = detail === 0 ? 3 : detail === 1 ? 5 : 8;
  const profile = detail < 2 ? frontStairToe.filter((_, i) => i % 2 === 0) : frontStairToe;
  for (let tread = 0; tread < stationCount; tread++) {
    const z0 = start + ((frontStairToeZ - start) * tread) / stationCount;
    const z1 = start + ((frontStairToeZ - start) * (tread + 1)) / stationCount;
    const cut = (marker, i) => threshold + ((marker.localTop - threshold) * (i + 1)) / stationCount;
    for (let j = 1; j < profile.length; j++) {
      const left = profile[j - 1];
      const right = profile[j];
      const a = cut(left, tread),
        b = cut(right, tread);
      sheet(
        out,
        'paving',
        [
          [left.x, a, z0],
          [left.x, a, z1],
          [right.x, b, z1],
          [right.x, b, z0],
        ],
        C.paving,
      );
      const lipA = tread === stationCount - 1 ? foundation : cut(left, tread + 1);
      const lipB = tread === stationCount - 1 ? foundation : cut(right, tread + 1);
      sheet(
        out,
        'paving',
        [
          [left.x, lipA, z1],
          [right.x, lipB, z1],
          [right.x, b, z1],
          [left.x, a, z1],
        ],
        C.paving,
      );
    }
    for (const [side, sign] of [
      [profile[0], -1],
      [profile.at(-1), 1],
    ]) {
      const height = cut(side, tread);
      const panel = [
        [side.x, foundation, z0],
        [side.x, foundation, z1],
        [side.x, height, z1],
        [side.x, height, z0],
      ];
      sheet(out, 'paving', sign < 0 ? panel : panel.toReversed(), C.paving);
    }
  }
  for (let i = 1; i < arrivalWalk.length; i++) {
    const previous = arrivalWalk[i - 1];
    const next = arrivalWalk[i];
    for (let j = 1; j < arrivalWalkX.length; j++) {
      const a = arrivalWalkX[j - 1],
        b = arrivalWalkX[j];
      const top = [
        [a, previous.localTop[j - 1], previous.z],
        [a, next.localTop[j - 1], next.z],
        [b, next.localTop[j], next.z],
        [b, previous.localTop[j], previous.z],
      ];
      sheet(out, 'paving', top, C.paving);
    }
    // Sides, so that the path stands on open ground where the road grading does not reach.
    for (const [j, side] of [
      [0, -1],
      [arrivalWalkX.length - 1, 1],
    ]) {
      const x = arrivalWalkX[j];
      const [p, q] = [previous, next].map(({ localTop, z }) => [x, localTop[j], z]);
      const low = ([u, y, z]) => [u, y - 1.7, z];
      face(out, 'paving', [p, q, low(q), low(p)], [side, 0, 0], C.paving);
    }
  }
  const last = arrivalWalk.at(-1);
  const rim = arrivalWalkX.map((x, j) => [x, last.localTop[j], last.z]);
  for (let j = 1; j < rim.length; j++) {
    const [p, q] = [rim[j - 1], rim[j]];
    const low = ([u, y, z]) => [u, y - 1.7, z];
    face(out, 'paving', [p, q, low(q), low(p)], [0, 0, 1], C.paving);
  }
}
function hall(out, detail) {
  walls(out, detail);
  columns(out, detail);
  stairs(out, detail);
  roof(out, detail);
}
export const buildSkyline = outward((out) => hall(out, 0), { grade: -4 });
export const buildDistrict = outward((out) => hall(out, 1), { grade: -4 });
export const buildStreet = outward((out) => hall(out, 2), { grade: -4 });
export const buildCloseup = outward((out) => hall(out, 3), { grade: -4 });
