/** Nine independently curved cast-glass wings around an open-centered dome. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  podium: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.87, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  bank: { graph: 'gravel', slot: 'foundation', roughness: 0.95, metallic: 0 },
  lines: { graph: 'metal_painted', slot: 'trim', roughness: 0.46, metallic: 0.27 },
  veil: {
    localRef: 'palette:#fdfcfb',
    slot: 'window',
    roughness: 0.43,
    metallic: 0,
    doubleSided: true,
  },
  seam: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.15,
    doubleSided: true,
  },
};
const tau = 2 * Math.PI;
const sector = tau / 9;
const landing = site.apron.deckHeightMeters;
const pale = [0.827, 0.821, 0.778];
const light = [0.878, 0.877, 0.847];
const stone = [0.624, 0.597, 0.531];
const earth = [0.536, 0.497, 0.36];
const dark = [0.238, 0.316, 0.32];
const tint = (c, m) => c.map((v) => v * m);
const uv = [
  [0, 0],
  [1, 0],
  [0, 1],
];
// Envelope proportions estimated from licensed side photographs, inside the 33 m OSM ring.
const curve = [
  [0, 13.45], [0.11, 15.28], [0.28, 15.76], [0.44, 15.39], [0.58, 13.7],
  [0.72, 10.99], [0.84, 7.7], [0.93, 4.58], [1, 1.21],
];

function radius(progress) {
  const index = curve.findIndex(([t]) => t >= progress);
  if (index <= 0) return curve[0][1];
  const [start, r0] = curve[index - 1],
    [end, r1] = curve[index];
  return r0 + ((r1 - r0) * (progress - start)) / (end - start);
}
function point(wing, v, t, inset = 0) {
  const fold = Math.sin(Math.PI * v);
  const swell = (0.046 * fold - 0.018 * (v - 0.5)) * (1 - 0.62 * t);
  const r = radius(t) * (1 + swell) + inset;
  const twist = 0.62 * Math.pow(t, 1.17);
  const span = 0.83 + 0.088 * t;
  const theta = wing * sector + (0.5 + (v - 0.5) * span) * sector + twist;
  const edge = Math.abs(2 * v - 1);
  const lift = 2.65 * Math.pow(1 - t, 4) * Math.pow(edge, 2.4);
  return [r * Math.sin(theta), landing + 29.98 * t + lift, r * Math.cos(theta)];
}
function triangle(out, slot, points, color) {
  out.addTriangle(slot, 'palette:#ffffff', points, normalFor(...points), uv, color);
}
function split(out, slot, [a, b, c, d], color) {
  triangle(out, slot, [a, b, c], color);
  triangle(out, slot, [a, c, d], color);
}
function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function terrace(out, tier) {
  const ring = site.bank[tier];
  const edge = landing - site.apron.stoneEdgeDepthMeters;
  const radius = site.apron.radiusMeters;
  const pointAt = (r, y, step) => {
    const angle = tau * step / ring.length;
    return [r * Math.sin(angle), y, r * Math.cos(angle)];
  };
  const deck = ring.map((_, step) => pointAt(radius, landing, step));
  out.addConvexPolygon('concrete', 'palette:#ffffff', deck, [0, 1, 0], (p) => [p[0], p[2]], pale);
  for (const [step, [extent, height]] of ring.entries()) {
    const next = (step + 1) % ring.length;
    const [nextExtent, nextHeight] = ring[next];
    const rim = pointAt(radius, edge, step);
    const nextRim = pointAt(radius, edge, next);
    face(out, 'podium', [rim, nextRim, deck[next], deck[step]], stone);
    face(out, 'bank', [rim, pointAt(extent, height, step), pointAt(nextExtent, nextHeight, next), nextRim], earth);
  }

  // The native footway between the upper stair and the apron becomes a short paved grade tie.
  // The lower landscaped stair remains host context.
  const { upper, lower, widthMeters, lowerHeightMeters } = site.approach;
  const run = lower.map((value, axis) => value - upper[axis]);
  const length = Math.hypot(...run);
  const cross = [run[1] / length, -run[0] / length];
  const pathPoint = ([x, z], y, side) => [x + cross[0] * side * widthMeters / 2, y, z + cross[1] * side * widthMeters / 2];
  const pathTop = [pathPoint(upper, landing, -1), pathPoint(lower, lowerHeightMeters, -1),
    pathPoint(lower, lowerHeightMeters, 1), pathPoint(upper, landing, 1)];
  face(out, 'concrete', pathTop, pale);
  for (const [i, j] of [[0, 1], [1, 2], [2, 3]]) {
    const bottom = (point) => [point[0], point[1] - 0.7, point[2]];
    face(out, 'podium', [pathTop[i], bottom(pathTop[i]), bottom(pathTop[j]), pathTop[j]], stone);
  }
}

function glassWing(out, wing, tier) {
  const rows = tier === 'skyline' ? 7 : tier === 'district' ? 13 : 21;
  const strips = tier === 'skyline' ? 3 : tier === 'district' ? 7 : 11;
  for (let row = 0; row < rows; row++) {
    const t = row / rows,
      next = (row + 1) / rows;
    for (let col = 0; col < strips; col++) {
      const a = col / strips,
        b = (col + 1) / strips;
      const tone = 0.97 + ((col * 3 + row * 5 + wing) % 5) * 0.012;
      const color = tint(col % 4 === 1 ? light : pale, tone);
      split(
        out,
        'veil',
        [point(wing, a, t), point(wing, b, t), point(wing, b, next), point(wing, a, next)],
        color,
      );
    }
    const lower = point(wing, 0.985, t, -0.105),
      lowerNext = point(wing + 1, 0.015, t, -0.105);
    const upper = point(wing, 0.985, next, -0.105),
      upperNext = point(wing + 1, 0.015, next, -0.105);
    split(
      out,
      'seam',
      [lower, lowerNext, upperNext, upper],
      tint(dark, 0.89 + 0.029 * ((row + wing) % 5)),
    );
  }
  const door = (side, y) => [
    13.26 * Math.sin((wing + 1 + 0.076 * side) * sector),
    y,
    13.26 * Math.cos((wing + 1 + 0.076 * side) * sector),
  ];
  face(
    out,
    'lines',
    [door(-1, landing), door(1, landing), door(1, landing + 3.18), door(-1, landing + 3.18)],
    dark,
  );
}

function oculus(out, tier) {
  const n = tier === 'skyline' ? 12 : tier === 'district' ? 18 : 30;
  const p = (r, y, i) => [r * Math.sin((i * tau) / n), y, r * Math.cos((i * tau) / n)];
  for (let i = 0; i < n; i++)
    face(
      out,
      'lines',
      [p(1.32, 30.36, i), p(1.32, 30.36, i + 1), p(0.95, 30.4, i + 1), p(0.95, 30.4, i)],
      dark,
    );
  out.addConvexPolygon(
    'seam',
    'palette:#ffffff',
    Array.from({ length: n }, (_, i) => p(0.95, 30.32, i)),
    [0, 1, 0],
    (p) => [p[0], p[2]],
    dark,
  );
}

// The glazed base is recessed below the outer leaves. It follows the lower shell without
// exposing the ground through the darker door and louver gaps.
function glazedBase(out, tier) {
  const divisions = tier === 'skyline' ? 18 : 54;
  const vertex = (step, y) => [13.19 * Math.sin(tau * step / divisions), y, 13.19 * Math.cos(tau * step / divisions)];
  for (let i = 0; i < divisions; i++) {
    const shade = i % (divisions / 9) === 0 ? 0.74 : 0.87;
    face(out, 'seam', [vertex(i, landing), vertex(i + 1, landing), vertex(i + 1, landing + 3.44), vertex(i, landing + 3.44)], tint(dark, shade));
  }
}

function temple(out, tier) {
  terrace(out, tier);
  glazedBase(out, tier);
  for (let wing = 0; wing < 9; wing++) glassWing(out, wing, tier);
  oculus(out, tier);
}
export const buildMaster = (out) => temple(out, 'master');
export const buildDistrict = (out) => temple(out, 'district');
export const buildSkyline = (out) => temple(out, 'skyline');
