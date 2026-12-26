/** Perforated aluminum canopy over the public court, the two old screening halls with the name
 * CINETECA NACIONAL on their dark fronts, and the two newer halls on the south side. */
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  aluminum: { graph: 'metal_painted', slot: 'roof', metallic: 0.23, roughness: 0.58 },
  fold: { graph: 'metal_painted', slot: 'trim', metallic: 0.23, roughness: 0.65 },
  wing: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.86 },
  court: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'cine lobby glazing',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.27,
  },
  skylight: {
    localRef: 'palette:#fefefe',
    name: 'clear weather glazing above the aluminum panels',
    slot: 'window',
    metallic: 0.04,
    roughness: 0.18,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.21],
    doubleSided: true,
  },
};
const ivory = [0.78, 0.81, 0.79],
  offwhite = [0.61, 0.64, 0.62],
  dark = [0.21, 0.23, 0.23];
const paving = [0.42, 0.42, 0.41],
  glass = [0.15, 0.23, 0.25];
const underside = [0.75, 0.71, 0.66],
  joint = [0.17, 0.165, 0.16],
  charcoal = [0.17, 0.155, 0.15],
  letterPaint = [0.72, 0.73, 0.7],
  granite = [0.56, 0.41, 0.355],
  signBoard = [0.78, 0.81, 0.83],
  steelDoor = [0.13, 0.15, 0.16];
const moveY = ([x, y, z], delta) => [x, y + delta, z];
const tint = (color, f) => color.map((x) => x * f);
const mix = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f);
const foundation = -6;

// The two south halls flank the public corridor.
const halls = [
  [[-25.5,-29.65],[-25.5,-7.32],[-59.85,-6.52],[-59.47,-30.69]],
  [[-26.02,6.57],[-26.05,29.78],[-59.31,30.29],[-60.08,6.14]],
];
// Sala 2 and Sala 3, the old halls on the north side, as mapped; the first edge is the court front.
const oldHalls = [
  { ring: [[13.87,-34.87],[16.18,-2.38],[33.83,-2.78],[39.73,-34.97]], west: true },
  { ring: [[16.04,3.83],[13.83,34.19],[37.99,29.23],[34.57,2.55]], west: false },
];
const oldTop = 11.6;
// x, height at mid width, west end, east end, fold, rise from the west edge to the east edge.
const sections = [
  [-25.33, 10.9, -29.59, 29.45, 0.0, 1.15],
  [-22.4, 11.3, -29.62, 29.54, 0.4, 1.15],
  [-16.1, 12.3, -29.62, 29.53, 1.35, 1.2],
  [-8.3, 13.1, -29.61, 29.50, 1.1, 1.35],
  [2.4, 13.5, -29.59, 29.46, 0.45, 1.55],
  [10.0, 13.7, -29.59, 29.43, -0.3, 1.9],
  [17.4, 13.8, -29.57, 29.41, -0.35, 2.2],
  [25.16, 13.8, -29.55, 29.39, 0.0, 2.3],
];
const thickness = 0.1;
function panel(out, key, points, color, up = true) {
  const direction = up ? points : [...points].reverse();
  quad(out, key, direction, normalFor(...direction.slice(0, 3)), color);
}
function surfacePoint(index, t) {
  const i = Math.min(sections.length - 2, Math.floor(index)),
    blend = index - i;
  const [x, h, z0, z1, tip, rise] = mix(sections[i], sections[i + 1], blend);
  const strength = t < 0.5 ? t * 2 : (1 - t) * 2;
  return [x + tip * (t - 0.5), h + rise * (t - 0.5) + strength * tip * 0.22, z0 + (z1 - z0) * t];
}
/** Lowest canopy height over a spot, read from the same surface; outside the canopy, at its edge. */
function coverHeight(x, z) {
  let i = 0;
  while (i < sections.length - 2 && sections[i + 1][0] < x) i++;
  const [a, b] = [sections[i], sections[i + 1]];
  const blend = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])));
  const t = Math.min(1, Math.max(0, (z + 29.6) / 59.05));
  return surfacePoint(i + blend, t)[1] - thickness;
}
const smooth = (from, to, value) => {
  const f = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return f * f * (3 - 2 * f);
};
/** Share of a triangle that is open: pinholes toward the lawn and the walls, wide in the middle. */
function openShare(x, z) {
  const fromEast = smooth(1, 30, 29.5 - z);
  const fromWest = 0.35 + 0.65 * smooth(0, 11, z + 29.6);
  const fromSouth = 0.35 + 0.65 * smooth(0, 10, x + 25.4);
  return 0.1 + 0.36 * fromEast * fromWest * fromSouth;
}
function sheetTriangle(out, points, color, up) {
  const [a, b, c] = up ? points : [points[0], points[2], points[1]];
  const uv = [a, b, c].map(([x, , z]) => [x, z]);
  out.addTriangle('aluminum', '', [a, b, c], normalFor(a, b, c), uv, color);
}
function triangleRing(out, triangle, gap, color) {
  const lower = (p) => moveY(p, -thickness);
  if (gap < 0.12) {
    sheetTriangle(out, triangle, color, true);
    sheetTriangle(out, triangle.map(lower), underside, false);
    return;
  }
  const center = triangle.reduce((sum, p) => sum.map((x, i) => x + p[i] / 3), [0, 0, 0]);
  const inner = triangle.map((p) => mix(center, p, gap));
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    const points = [triangle[i], triangle[j], inner[j], inner[i]];
    panel(out, 'aluminum', points, color);
    panel(out, 'aluminum', points.map(lower), underside, false);
  }
}
function cover(out, columns, rows, tier, hasGlass) {
  const point = (u, v) => surfacePoint((u * (sections.length - 1)) / columns, v / rows);
  for (let i = 0; i < columns; i++) {
    for (let j = 0; j < rows; j++) {
      const a = point(i, j),
        b = point(i, j + 1),
        c = point(i + 1, j + 1),
        d = point(i + 1, j);
      const [left, right] = (i + j) % 2 ? [[a,b,d], [b,c,d]] : [[a,b,c], [a,c,d]];
      for (const [k, half] of [left, right].entries()) {
        const x = (half[0][0] + half[1][0] + half[2][0]) / 3;
        const z = (half[0][2] + half[1][2] + half[2][2]) / 3;
        const share = openShare(x, z) * (0.94 + 0.03 * ((i * 5 + j * 7 + k) % 5));
        triangleRing(out, half, share, tint(ivory, 0.91 + 0.025 * ((i + j + k) % 4)));
      }
    }
  }
  if (tier === 'master') {
    // Dark joints between the large panels, on the underside along the rows and columns of holes.
    const drop = thickness + 0.03;
    const strip = (p, q, wide) => {
      const points = [p, q, q.map((v, n) => v + wide[n]), p.map((v, n) => v + wide[n])].map((v) => moveY(v, -drop));
      const down = normalFor(...points.slice(0, 3))[1] < 0;
      panel(out, 'fold', points, joint, down);
    };
    for (let j = 3; j < rows; j += 3)
      for (let i = 0; i < columns; i++) strip(point(i, j), point(i + 1, j), [0, 0, 0.05]);
    for (let j = 0; j < rows; j++) {
      const shift = Math.floor(j / 3) % 2 ? 2 : 0;
      for (let i = 2 + shift; i < columns; i += 4) strip(point(i, j), point(i, j + 1), [0.05, 0, 0]);
    }
  }
  for (let j = 0; j < rows; j++) {
    for (const side of [0, columns]) {
      const a = point(side, j),
        b = point(side, j + 1);
      const base = (p) => moveY(p, -0.33);
      panel(out, 'fold', [a, b, base(b), base(a)], offwhite, side === columns);
    }
  }
  for (let i = 0; i < columns; i++) {
    for (const edge of [0, rows]) {
      const a = point(i, edge),
        b = point(i + 1, edge);
      const lower = (p) => {
        // The deep fold toward the lawn hangs from the south side and runs out before the old hall.
        const south = 7.6 + 2.9 * Math.max(0, 1 - Math.abs(p[0] + 2.0) / 25);
        const y = p[0] < -2 ? south : south + (p[1] - 0.72 - south) * smooth(-2, 12, p[0]);
        return edge === rows ? [p[0], y, p[2] - 0.8 * (1 - smooth(-2, 12, p[0]))] : moveY(p, -0.72);
      };
      panel(out, 'fold', [a, b, lower(b), lower(a)], ivory, edge !== rows);
    }
    if (hasGlass) {
      const clear = (column, across) =>
        moveY(surfacePoint((column * (sections.length - 1)) / columns, across), 0.13);
      panel(out,'skylight',[clear(i,.18),clear(i,.82),clear(i+1,.82),clear(i+1,.18)],[0.71,0.78,0.8]);
    }
  }
}
/** Level paving of the court and of the passage between the south halls, 0.1 m proud of the ground. */
function plaza(out) {
  prism(out, 'court', [[-63,-5.7],[-25.1,-6.53],[-25.1,5.85],[-63,5.6]], -0.4, 0.1, paving);
  prism(out, 'court', [[-25.1,-28.9],[24.6,-28.9],[24.6,28.9],[3.7,30.7],[-25.1,30.7]], -0.4, 0.1, paving);
}

function screeningHalls(out, detail) {
  for (const ring of halls) {
    prism(out, 'wing', ring, foundation, 11.55, dark);
    prism(out, 'aluminum', ring, 11.55, 11.9, offwhite);
    const entrance = wallFace(ring[1], ring[0]);
    const count = detail ? 12 : 5;
    for (let i = 0; i < count; i++) {
      const u = (i * entrance.length) / count + 0.08;
      const v = ((i + 1) * entrance.length) / count - 0.08;
      const points = [entrance.P(u, 0.34, 0.06), entrance.P(v, 0.34, 0.06), entrance.P(v, 3.5, 0.06), entrance.P(u, 3.5, 0.06)];
      panel(out, 'glass', points, tint(glass, 0.86 + 0.06 * (i % 4)));
    }
  }
}

const strokes = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.36, 0.78, 0.36]],
  C: [[1, 1, 0.2, 1], [0.2, 1, 0, 0.8], [0, 0.8, 0, 0.2], [0, 0.2, 0.2, 0], [0.2, 0, 1, 0]],
  E: [[0, 0, 0, 1], [0, 1, 0.9, 1], [0, 0.52, 0.75, 0.52], [0, 0, 0.9, 0]],
  I: [[0.5, 0, 0.5, 1]],
  L: [[0, 1, 0, 0], [0, 0, 0.9, 0]],
  N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]],
  O: [[0.25, 0, 0, 0.25], [0, 0.25, 0, 0.75], [0, 0.75, 0.25, 1], [0.25, 1, 0.75, 1], [0.75, 1, 1, 0.75], [1, 0.75, 1, 0.25], [1, 0.25, 0.75, 0], [0.75, 0, 0.25, 0]],
  T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]],
};
/** Raised letters on a wall face; upright strokes are heavy and level ones thin, as in the sign. */
function lettering(out, face, text, from, pitch, y, height, tier) {
  const width = pitch * 0.55;
  for (const [i, letter] of [...text].entries()) {
    const u = from + (i + 0.5) * pitch;
    if (tier !== 'master') {
      const points = [[-0.32, 0], [0.32, 0], [0.32, 1], [-0.32, 1]].map(([a, v]) => face.P(u + a * width, y + v * height, 0.16));
      panel(out, 'fold', points, tint(letterPaint, 0.86));
      continue;
    }
    for (const [n, [a, b, c, d]] of strokes[letter].entries()) {
      const p = [u + (a - 0.5) * width, y + b * height];
      const q = [u + (c - 0.5) * width, y + d * height];
      const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const heavy = height * (0.034 + (0.046 * Math.abs(q[1] - p[1])) / length);
      const [du, dy] = [((q[0] - p[0]) / length) * heavy, ((q[1] - p[1]) / length) * heavy];
      const lift = 0.14 + n * 0.031;
      const ends = [
        [p[0] - du * 0.6 + dy, p[1] - dy * 0.6 - du],
        [q[0] + du * 0.6 + dy, q[1] + dy * 0.6 - du],
        [q[0] + du * 0.6 - dy, q[1] + dy * 0.6 + du],
        [p[0] - du * 0.6 - dy, p[1] - dy * 0.6 + du],
      ];
      panel(out, 'fold', ends.map(([s, t]) => face.P(s, t, lift)), letterPaint);
      for (let e = 0; e < 4; e++) {
        const [f, g] = [ends[e], ends[(e + 1) % 4]];
        panel(out, 'fold', [face.P(...f, 0.08), face.P(...g, 0.08), face.P(...g, lift), face.P(...f, lift)], tint(letterPaint, 0.6));
      }
    }
  }
}
/** A flat plate on a wall face, with its rim. */
function plate(out, face, u0, u1, y0, y1, lift, color, key = 'fold') {
  const at = (u, y, n) => face.P(u, y, n);
  panel(out, key, [at(u0, y0, lift), at(u1, y0, lift), at(u1, y1, lift), at(u0, y1, lift)], color);
  const rim = [[u0, y0], [u1, y0], [u1, y1], [u0, y1]];
  for (let e = 0; e < 4; e++) {
    const [f, g] = [rim[e], rim[(e + 1) % 4]];
    panel(out, key, [at(...f, 0.0), at(...g, 0.0), at(...g, lift), at(...f, lift)], tint(color, 0.7));
  }
}
function oldScreeningHalls(out, tier) {
  for (const { ring, west } of oldHalls) {
    prism(out, 'wing', ring, foundation, oldTop, charcoal);
    prism(out, 'aluminum', ring, oldTop, oldTop + 0.3, offwhite);
    // The dark court front and the passage side run up to the canopy; the flat roof lies lower.
    const face = wallFace(ring[0], ring[1]);
    const inside = west ? [ring[1], ring[2]] : [ring[3], ring[0]];
    const passage = wallFace(...inside);
    const reach = Math.abs((24.9 - inside[west ? 0 : 1][0]) / passage.along[0]);
    const upTo = (wall, from, to, n) => {
      const at = (i, depth, y) => {
        const p = wall.P(from + ((to - from) * i) / n, 0, depth);
        return [p[0], y ?? coverHeight(p[0], p[2]) - 0.02, p[2]];
      };
      for (let i = 0; i < n; i++) {
        panel(out, 'wing', [at(i, 0.06, oldTop - 0.2), at(i + 1, 0.06, oldTop - 0.2), at(i + 1, 0.06), at(i, 0.06)], charcoal);
        panel(out, 'wing', [at(i, -0.4, oldTop + 0.3), at(i + 1, -0.4, oldTop + 0.3), at(i + 1, -0.4), at(i, -0.4)], charcoal, false);
      }
    };
    upTo(face, west ? 0 : -0.06, face.length + (west ? 0.06 : 0), tier === 'skyline' ? 2 : 8);
    if (tier !== 'skyline')
      upTo(passage, west ? -0.06 : passage.length - reach, west ? reach : passage.length + 0.06, 3);
    if (tier === 'skyline') continue;
    const along = (z) => Math.abs(z - ring[0][1]);
    if (west) lettering(out, face, 'CINETECA', along(-16.7), 1.35, 9.1, 1.2, tier);
    else lettering(out, face, 'NACIONAL', along(6.7), 1.42, 9.7, 1.35, tier);
    const doors = west ? [[-11.7, -8.8]] : [[9.9, 12.2]];
    const posters = west ? [[-27.8, -25.2], [-23.9, -21.4], [-20, -17.4]] : [[18.9, 22.3], [24.6, 28]];
    for (const [z0, z1] of doors) plate(out, face, along(z0), along(z1), -0.4, 2.3, 0.05, steelDoor);
    for (const [z0, z1] of posters) plate(out, face, along(z0), along(z1), 0.9, 2.4, 0.09, signBoard);
  }
  if (tier === 'skyline') return;
  // Granite marquee with its light board across the passage between the halls.
  const y = 2.6;
  box(out, 'wing', [13.6, y, -3.4], [17.2, y + 2.5, 7.4], granite);
  box(out, 'fold', [13.52, y + 0.42, -2.9], [13.6, y + 2.05, 4.4], signBoard);
  if (tier === 'master') {
    box(out, 'fold', [14.0, y + 0.42, -3.48], [16.6, y + 2.05, -3.4], signBoard);
    for (const h of [0.75, 1.08, 1.41, 1.74])
      box(out, 'fold', [13.48, y + h - 0.012, -2.86], [13.52, y + h + 0.012, 4.36], joint);
  }
}

function build(out, columns, rows, tier) {
  plaza(out);
  screeningHalls(out, tier === 'master');
  oldScreeningHalls(out, tier);
  cover(out, columns, rows, tier, tier !== 'skyline');
  // Folded hall-side panels hold the opening over the east approach and screen the lower walls.
  panel(out, 'fold', [[-26.04,11.50,29.48],[-20.15,11.56,29.47],[-28.5,5.4,29.70],[-46.0,5.4,29.93]], ivory, false);
  panel(out, 'fold', [[-46.0,5.4,29.93],[-28.5,5.4,29.70],[-42.6,-1.77,30.04],[-58.4,-1.78,30.23]], offwhite, false);
  box(out, 'fold', [-54.4,3.0,-7.6], [-25.7,3.39,-5.2], dark);
  const balcony = wallFace(halls[0][2], halls[0][1]);
  for (const x of [6, 15, 24]) {
    const a = balcony.P(x, 2.05, 0.03);
    const b = balcony.P(x, 3.02, 1.65);
    beam(out, 'fold', a, b, 0.21, 0.21, dark);
    panel(out,'glass',[balcony.P(x,3.39,.06),balcony.P(x+2.1,3.39,.06),balcony.P(x+2.1,6.05,.06),balcony.P(x,6.05,.06)],glass);
  }
  if (tier !== 'skyline') {
    box(out, 'fold', [-54.2,4.34,-5.34], [-25.80,4.42,-5.24], offwhite);
    for (const x of [-54.15, -49.45, -44.75, -40.05, -35.35, -30.65, -25.95])
      box(out, 'fold', [x,3.39,-5.34], [x+0.08,4.34,-5.24], offwhite);
    for (const x of [-54.15, -25.95]) {
      box(out, 'fold', [x,4.34,-7.0], [x+0.08,4.42,-5.24], offwhite);
      box(out, 'fold', [x,3.39,-6.43], [x+0.08,4.34,-6.33], offwhite);
    }
  }
}
export const buildSkyline = outward((out) => build(out, 6, 5, 'skyline'), { ground: ['court', 'aluminum'], grade: -2, open: ['skylight'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 12, 8, 'district'), { ground: ['court', 'aluminum'], grade: -2, open: ['skylight'], maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 28, 21, 'master'), { ground: ['court', 'aluminum'], grade: -2, open: ['skylight'] });
