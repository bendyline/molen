/** Nine independently curved cast-glass wings around an open-centered dome. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  podium: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.87, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  lines: { graph: 'metal_painted', slot: 'trim', roughness: 0.46, metallic: 0.27 },
  veil: {
    localRef: 'palette:#fdfcfb',
    slot: 'window',
    roughness: 0.43,
    metallic: 0,
    alphaMode: 'BLEND',
    doubleSided: true,
    baseColorFactor: [1, 1, 1, 0.9],
  },
  seam: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.15,
    alphaMode: 'BLEND',
    doubleSided: true,
    baseColorFactor: [1, 1, 1, 0.67],
  },
};
const tau = 2 * Math.PI;
const sector = tau / 9;
const landing = 1.8;
const pale = [0.773, 0.738, 0.64];
const light = [0.867, 0.822, 0.714];
const stone = [0.596, 0.548, 0.441];
const frame = [0.601, 0.556, 0.447];
const dark = [0.284, 0.391, 0.362];
const tint = (c, m) => c.map((v) => v * m);
const uv = [
  [0, 0],
  [1, 0],
  [0, 1],
];
const curve = [
  [0, 14.96],
  [0.085, 15.6],
  [0.21, 15.5],
  [0.37, 14.63],
  [0.51, 13.29],
  [0.66, 11.55],
  [0.8, 8.38],
  [0.9, 5.51],
  [1, 1.91],
];

function radius(progress) {
  const index = curve.findIndex(([t]) => t >= progress);
  if (index <= 0) return curve[0][1];
  const [start, r0] = curve[index - 1],
    [end, r1] = curve[index];
  return r0 + ((r1 - r0) * (progress - start)) / (end - start);
}
function point(wing, v, t, raise = 0) {
  const fold = Math.sin(Math.PI * v);
  const swell = (0.068 * fold - 0.025 * (v - 0.5)) * (1 - 0.7 * t);
  const r = radius(t) * (1 + swell) + raise;
  const twist = 0.66 * Math.pow(t, 1.18);
  const span = 0.83 + 0.088 * t;
  const theta = wing * sector + (0.5 + (v - 0.5) * span) * sector + twist;
  const edge = Math.abs(2 * v - 1);
  const lift = 3.65 * Math.pow(1 - t, 4) * Math.pow(edge, 2.4);
  return [r * Math.sin(theta), landing + 30 * t + lift, r * Math.cos(theta)];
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

function podium(out, tier) {
  const n = tier === 'skyline' ? 18 : tier === 'district' ? 36 : 54;
  const steps = tier === 'skyline' ? 3 : 5;
  const angle = (i) => (i * tau) / n;
  const pt = (r, y, a) => [r * Math.sin(a), y, r * Math.cos(a)];
  for (let i = 0; i < steps; i++) {
    const lo = (landing * i) / steps,
      hi = (landing * (i + 1)) / steps;
    const r = 22.5 - (3.3 * i) / steps;
    const inside = r - 3.3 / steps;
    for (let j = 0; j < n; j++) {
      const a = angle(j),
        b = angle(j + 1);
      face(out, 'podium', [pt(r, lo, a), pt(r, lo, b), pt(r, hi, b), pt(r, hi, a)], stone);
      face(
        out,
        'concrete',
        [pt(inside, hi, a), pt(r, hi, a), pt(r, hi, b), pt(inside, hi, b)],
        tint(pale, 0.82 + (j % 4) * 0.017),
      );
    }
  }
  const deck = Array.from({ length: n }, (_, i) => pt(19.2, landing, angle(i)));
  out.addConvexPolygon('concrete', 'palette:#ffffff', deck, [0, 1, 0], (p) => [p[0], p[2]], pale);
  const ranks = tier === 'skyline' ? 4 : 9;
  for (let step = 0; step < ranks; step++) {
    const z = 28.65 - (7.98 * step) / ranks;
    const y = ((step + 1) * 0.69) / ranks;
    box(out, 'concrete', [-4.65, 0, z - 7.98 / ranks], [4.65, y, z], stone);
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
      const tone = 0.943 + (col % 4) * 0.031 + ((col * 3 + row * 5 + wing) % 5) * 0.014;
      const color = tint(col % 4 === 1 ? light : pale, tone);
      split(
        out,
        'veil',
        [point(wing, a, t), point(wing, b, t), point(wing, b, next), point(wing, a, next)],
        color,
      );
      if (tier === 'skyline' || col === 0 || row % 3 === 1) continue;
      const f = 0.0047 + 0.0027 * (1 - t);
      split(
        out,
        'lines',
        [
          point(wing, a - f, t, 0.027),
          point(wing, a + f, t, 0.027),
          point(wing, a + f, next, 0.027),
          point(wing, a - f, next, 0.027),
        ],
        tint(frame, 0.94),
      );
    }
    const lower = point(wing, 1, t, -0.37),
      lowerNext = point(wing + 1, 0, t, -0.37);
    const upper = point(wing, 1, next, -0.37),
      upperNext = point(wing + 1, 0, next, -0.37);
    split(
      out,
      'seam',
      [lower, lowerNext, upperNext, upper],
      tint(dark, 0.89 + 0.029 * ((row + wing) % 5)),
    );
  }
  const door = (side, y) => [
    14.65 * Math.sin((wing + 1 + 0.076 * side) * sector),
    y,
    14.65 * Math.cos((wing + 1 + 0.076 * side) * sector),
  ];
  face(
    out,
    'seam',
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
      [p(1.93, 31.79, i), p(1.93, 31.79, i + 1), p(1.25, 31.81, i + 1), p(1.25, 31.81, i)],
      frame,
    );
  out.addConvexPolygon(
    'seam',
    'palette:#ffffff',
    Array.from({ length: n }, (_, i) => p(1.25, 31.5, i)),
    [0, 1, 0],
    (p) => [p[0], p[2]],
    dark,
  );
}

function temple(out, tier) {
  podium(out, tier);
  for (let wing = 0; wing < 9; wing++) glassWing(out, wing, tier);
  oculus(out, tier);
}
export const buildMaster = (out) => temple(out, 'master');
export const buildDistrict = (out) => temple(out, 'district');
export const buildSkyline = (out) => temple(out, 'skyline');
