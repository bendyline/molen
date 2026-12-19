/** Piassa civic memorial with the red portico and the patterned curved assembly wing. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  grade: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  wall: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.87, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.53, metallic: 0.13 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.32, metallic: 0.15 },
};
const red = [0.638, 0.169, 0.135];
const bone = [0.704, 0.663, 0.59];
const gray = [0.46, 0.453, 0.421];
const roof = [0.578, 0.585, 0.546];
const pavement = [0.636, 0.605, 0.538];
const glaze = [0.201, 0.347, 0.383];
const bronze = [0.493, 0.318, 0.21];
const steel = [0.392, 0.456, 0.45];
const tau = 2 * Math.PI;
const tint = (clr, f) => clr.map((c) => c * f);

function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}
function quadRings(out, slot, low, high, color) {
  for (let i = 0; i < low.length; i++) {
    const k = (i + 1) % low.length;
    face(out, slot, [low[i], low[k], high[k], high[i]], color);
  }
}
function top(out, slot, points, color) {
  out.addConvexPolygon(slot, 'palette:#ffffff', points, [0, 1, 0], (p) => [p[0], p[2]], color);
}

// Plan rule: OSM relation 20780702 in the model frame. +Z is the outward normal of the mapped
// 76 m west wall (bearing 295.9 deg, toward City Hall); the origin is the centre of the main
// outer's bounding box. The main mass, podium and portico fill that outer; the rounded wing is an
// equal-area cylinder on the smaller outer.
const mainOuter = [
  [51.9, 57.9],
  [50.6, -17.1],
  [-7.9, -57.9],
  [-51.9, 1.5],
  [-31, 19.8],
  [-24.7, 33],
  [-24.4, 57.9],
];
const front = { left: -24.4, right: 51.5, line: 57.9, glass: 31, posts: 38.5, stepTop: 45.2 };
const wing = { x: -56.25, z: 36.7, radius: 22.4 };
const mainCentroid = [4.18, -4.69];

/** Clip the mapped outer to z <= limit; each limit used crosses the outer exactly twice. */
function clipOuter(limit) {
  const ring = [];
  for (let i = 0; i < mainOuter.length; i++) {
    const a = mainOuter[i];
    const b = mainOuter[(i + 1) % mainOuter.length];
    if (a[1] <= limit) ring.push(a);
    if ((a[1] - limit) * (b[1] - limit) < 0) {
      const t = (limit - a[1]) / (b[1] - a[1]);
      ring.push([a[0] + (b[0] - a[0]) * t, limit]);
    }
  }
  return ring;
}
/** Split a clipped outer into convex pieces at its notch vertices. */
function convexPieces(ring) {
  const notch = ring.findIndex(([x, z]) => x === -31 && z === 19.8);
  const pieces = [ring.slice(0, notch + 1)];
  // The rest wraps the notch; fan it from the vertex after the notch corner.
  const rest = [...ring.slice(notch), ring[0]];
  for (let j = 2; j < rest.length; j++) pieces.push([rest[1], rest[j], rest[(j + 1) % rest.length]]);
  return pieces;
}
function slab(out, slot, ring, y0, y1, wallColor, cap = true) {
  const low = ring.map(([x, z]) => [x, y0, z]);
  const high = ring.map(([x, z]) => [x, y1, z]);
  quadRings(out, slot, low, high, wallColor);
  if (!cap) return;
  for (const piece of convexPieces(ring))
    top(
      out,
      slot,
      piece.map(([x, z]) => [x, y1, z]),
      wallColor,
    );
}

function redPortico(out, tier) {
  const { left, right, glass, posts: postLine, stepTop, line } = front;
  const mid = (left + right) / 2;
  const brow = [
    [left, glass - 10],
    [right, glass - 10],
    [right, postLine + 4.5],
    [left, postLine + 4.5],
  ];
  const eave = brow.map(([x, z]) => [x, 24.0 + (x - mid) * 0.026 - (z - glass) * 0.036, z]);
  const soffit = brow.map(([x, z]) => [x, 21.4 + (x - mid) * 0.026 - (z - glass) * 0.029, z]);
  quadRings(out, 'wall', soffit, eave, bone);
  top(out, 'roof', eave, roof);
  out.addConvexPolygon('wall', 'palette:#ffffff', soffit, [0, -1, 0], (p) => [p[0], p[2]], gray);

  const count = 8;
  const levels = [2.01, 8.37, 14.99, 21.15];
  for (let i = 0; i < count; i++) {
    const x = left + 8 + ((right - left - 16) * i) / (count - 1),
      z = postLine;
    const section = (xx, y, zz) => [
      [xx - 0.85, y, zz + 0.74],
      [xx + 0.85, y, zz + 0.74],
      [xx + 0.85, y, zz - 0.74],
      [xx - 0.85, y, zz - 0.74],
    ];
    const low = section(x, 2.01, z);
    const hi = section(
      x + (i % 4 === 2 ? 1.18 : -0.46),
      21.44 + 0.026 * (x - mid) - 0.029 * (z - 0.52 - glass),
      z - 0.52,
    );
    quadRings(out, 'metal', low, hi, tint(red, 0.85 + (i % 4) * 0.065));
    top(out, 'metal', hi, red);
    box(out, 'wall', [x - 1.07, 1.94, z - 0.96], [x + 1.07, 2.28, z + 0.96], gray);
  }
  slab(out, 'grade', clipOuter(stepTop), 0, 2.01, pavement);
  slab(out, 'wall', clipOuter(glass), 2.01, 19.96, gray, false);
  slab(out, 'roof', clipOuter(glass), 19.96, 20.35, roof);
  const glassLeft = left + 10.2,
    glassRight = right - 5;
  box(out, 'wall', [left, 2, glass - 8], [glassLeft, 20.5, glass + 0.65], bone);
  box(out, 'wall', [glassRight, 2, glass - 8], [right - 0.1, 20.02, glass + 0.65], bone);
  const spans = tier === 'master' ? 22 : tier === 'district' ? 13 : 6;
  const faceZ = glass + 0.4;
  for (let row = 0; row < levels.length - 1; row++) {
    const y0 = levels[row],
      y1 = levels[row + 1] - 0.4;
    for (let i = 0; i < spans; i++) {
      const x = glassLeft + ((glassRight - glassLeft) * i) / spans,
        b = glassLeft + ((glassRight - glassLeft) * (i + 1)) / spans;
      face(
        out,
        'glass',
        [
          [x, y0, faceZ],
          [b, y0, faceZ],
          [b, y1, faceZ],
          [x, y1, faceZ],
        ],
        tint(glaze, 0.89 + ((row + 2 * i) % 6) * 0.052),
      );
      if (tier === 'skyline') continue;
      box(out, 'metal', [x - 0.085, y0, faceZ - 0.06], [x + 0.085, y1, faceZ + 0.08], steel);
    }
    box(out, 'wall', [glassLeft - 0.15, y1, faceZ - 0.11], [glassRight + 0.08, y1 + 0.36, faceZ + 0.36], gray);
  }

  const steps = tier === 'master' ? 14 : tier === 'district' ? 8 : 4;
  const run = line - stepTop;
  for (let i = 0; i < steps; i++) {
    const z = line - (i * run) / steps;
    box(out, 'grade', [left, 0, z - run / steps], [right, (2.01 * (i + 1)) / steps, z], pavement);
  }
}

function roundedWing(out, tier) {
  const n = tier === 'master' ? 52 : tier === 'district' ? 32 : 18;
  const point = (a, y, offset = 0) => [
    wing.x + (wing.radius + offset) * Math.sin(a),
    y,
    wing.z + (wing.radius + offset) * Math.cos(a),
  ];
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n,
      b = (tau * (i + 1)) / n;
    face(out, 'wall', [point(a, 0), point(b, 0), point(b, 4.11), point(a, 4.11)], gray);
    for (const [y0, y1, slot, color] of [
      [4.11, 17.92, 'wall', bone],
      [17.92, 18.58, 'metal', bronze],
      [18.58, 19.44, 'wall', bone],
    ]) {
      face(
        out,
        slot,
        [point(a, y0), point(b, y0), point(b, y1), point(a, y1)],
        tint(color, 0.94 + (i % 5) * 0.032),
      );
    }
    if (tier === 'skyline') continue;
    const lead = a + (b - a) * 0.13,
      tail = b - (b - a) * 0.12;
    for (let row = 0; row < 3; row++) {
      const y = 5.22 + 3.88 * row;
      const swatch = (i * 9 + row * 3) % 8;
      const color = swatch < 2 ? glaze : swatch < 4 ? bronze : gray;
      face(
        out,
        'metal',
        [
          point(lead, y, 0.063),
          point(tail, y, 0.063),
          point(tail, y + 2.45, 0.063),
          point(lead, y + 2.45, 0.063),
        ],
        tint(color, 0.91 + (i % 5) * 0.037),
      );
      if (tier === 'district') continue;
      for (let bar = 1; bar < 4; bar++) {
        const a0 = lead + (tail - lead) * (bar / 4),
          a1 = a0 + (tail - lead) * 0.028;
        face(
          out,
          'metal',
          [
            point(a0, y + 0.1, 0.1),
            point(a1, y + 0.1, 0.1),
            point(a1, y + 2.36, 0.1),
            point(a0, y + 2.36, 0.1),
          ],
          bone,
        );
      }
    }
  }
  top(
    out,
    'roof',
    Array.from({ length: n }, (_, i) => point((tau * i) / n, 19.44)),
    roof,
  );
  box(out, 'wall', [wing.x - 5, 19.39, wing.z - 6.2], [wing.x + 5, 20.37, wing.z + 5.1], gray);
}

function memorial(out, tier) {
  redPortico(out, tier);
  roundedWing(out, tier);
  const [cx, cz] = mainCentroid;
  box(out, 'wall', [cx - 5, 20.3, cz - 6.2], [cx + 5, 21.28, cz + 5.1], gray);
}
export const buildMaster = outward((out) => memorial(out, 'master'));
export const buildDistrict = outward((out) => memorial(out, 'district'));
export const buildSkyline = outward((out) => memorial(out, 'skyline'));
