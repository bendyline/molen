/** Folded aluminum envelope, perforated shade and public court. */
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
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
const paving = [0.51, 0.5, 0.46],
  glass = [0.15, 0.23, 0.25];
const moveY = ([x, y, z], delta) => [x, y + delta, z];
const tint = (color, f) => color.map((x) => x * f);
const mix = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f);
export const courtGrade = (x, z) =>
  x * 0.059 + z * 0.045 + 0.11 * Math.max(0, -30 - x) + 0.14 * Math.max(0, x - 5);
const foundation = -6;

// The two south halls flank the public corridor. The older northern cinemas stay map-driven.
const halls = [
  [[-25.5,-29.65],[-25.5,-7.32],[-59.85,-6.52],[-59.47,-30.69]],
  [[-26.02,6.57],[-26.05,29.78],[-59.31,30.29],[-60.08,6.14]],
];
const sections = [
  [-25.33, 10.9, -29.59, 29.45, 0.0],
  [-22.4, 11.2, -29.62, 29.54, 0.4],
  [-16.1, 12.7, -29.62, 29.53, 1.35],
  [-8.3, 13.65, -29.61, 29.50, 1.1],
  [2.4, 13.35, -29.59, 29.46, 0.45],
  [10.0, 12.8, -29.59, 29.43, -0.3],
  [17.4, 12.15, -29.57, 29.41, -0.35],
  [25.16, 11.95, -29.55, 29.39, 0.0],
];
function panel(out, key, points, color, up = true) {
  const direction = up ? points : [...points].reverse();
  quad(out, key, direction, normalFor(...direction.slice(0, 3)), color);
}
function surfacePoint(index, t) {
  const i = Math.min(sections.length - 2, Math.floor(index)),
    blend = index - i;
  const [x, h, z0, z1, tip] = mix(sections[i], sections[i + 1], blend);
  const strength = t < 0.5 ? t * 2 : (1 - t) * 2;
  return [x + tip * (t - 0.5), h + 1.15 * (t - 0.5) + strength * tip * 0.22, z0 + (z1 - z0) * t];
}
function triangleRing(out, triangle, gap, color, thickness, edgeWalls) {
  const center = triangle.reduce((sum, p) => sum.map((x, i) => x + p[i] / 3), [0, 0, 0]);
  const inner = triangle.map((p) => mix(center, p, gap));
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    const points = [triangle[i], triangle[j], inner[j], inner[i]];
    panel(out, 'aluminum', points, color);
    panel(
      out,
      'aluminum',
      points.map((p) => moveY(p, -thickness)),
      tint(color, 0.88),
      false,
    );
    if (edgeWalls) {
      panel(
        out,
        'fold',
        [inner[j], inner[i], moveY(inner[i], -thickness), moveY(inner[j], -thickness)],
        offwhite,
      );
    }
  }
}
function cover(out, columns, rows, deep, hasGlass) {
  const point = (u, v) => surfacePoint((u * (sections.length - 1)) / columns, v / rows);
  for (let i = 0; i < columns; i++) {
    for (let j = 0; j < rows; j++) {
      const a = point(i, j),
        b = point(i, j + 1),
        c = point(i + 1, j + 1),
        d = point(i + 1, j);
      const middle = j > rows * 0.25 && j < rows * 0.68;
      const strength = (middle ? 0.53 : 0.37) + 0.052 * ((i * 5 + j * 7) % 5);
      const [left, right] = (i + j) % 2 ? [[a,b,d], [b,c,d]] : [[a,b,c], [a,c,d]];
      triangleRing(out, left, strength, tint(ivory, 0.91 + 0.025 * ((i + j) % 4)), 0.1, deep);
      triangleRing(out, right, strength - 0.015, tint(ivory, 0.905 + 0.028 * ((i + j + 2) % 4)), 0.1, deep);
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
        const rise = Math.max(0, 1 - Math.abs(p[0] + 2.0) / 25);
        return edge === rows ? [p[0], 7.6 + 4.4 * rise, p[2] - 0.80] : moveY(p, -0.72);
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
function plaza(out) {
  const rings = [
    [[-63,-5.7],[-30,-6.45],[-30,5.85],[-63,5.6]],
    [[-30,-6.45],[-25.1,-6.53],[-25.1,5.85],[-30,5.85]],
    [[-25.1,-28.9],[5,-28.9],[5,28.9],[3.7,30.7],[-25.1,30.7]],
    [[5,-28.9],[24.6,-28.9],[24.6,28.9],[5,28.9]],
  ];
  for (const ring of rings) {
    const indices = triangulate(ring.flat());
    for (let i = 0; i < indices.length; i += 3) {
      const points = indices.slice(i, i + 3).map((j) => {
        const [x, z] = ring[j];
        return [x, courtGrade(x, z) + 0.10, z];
      });
      const ordered = normalFor(...points)[1] > 0 ? points : points.reverse();
      out.addTriangle('court', 'palette:#ffffff', ordered, normalFor(...ordered), [[0,0],[1,0],[0,1]], paving);
    }
  }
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
      const lower = (s) => {
        const [x, , z] = entrance.P(s, 0);
        return courtGrade(x, z) + 0.34;
      };
      const points = [entrance.P(u, lower(u), 0.06), entrance.P(v, lower(v), 0.06), entrance.P(v, 3.5, 0.06), entrance.P(u, 3.5, 0.06)];
      panel(out, 'glass', points, tint(glass, 0.86 + 0.06 * (i % 4)));
    }
  }
}

function build(out, columns, rows, tier) {
  plaza(out);
  screeningHalls(out, tier === 'master');
  cover(out, columns, rows, tier === 'master', tier !== 'skyline');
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
export const buildSkyline = outward((out) => build(out, 6, 4, 'skyline'), { ground: ['court'], grade: -2, open: ['skylight'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 12, 8, 'district'), { ground: ['court'], grade: -2, open: ['skylight'], maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 18, 14, 'master'), { ground: ['court'], grade: -2, open: ['skylight'] });
