/** Whirlwind Court's rotating crown, glazed clerestory and open roof position. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  silver: { graph: 'metal_painted', slot: 'roof', metallic: 0.34, roughness: 0.6 },
  lattice: { graph: 'metal_painted', slot: 'trim', metallic: 0.38, roughness: 0.56 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  seats: { graph: 'metal_painted', slot: 'wall', metallic: 0.04, roughness: 0.78 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Whirlwind blue-grey glazing',
    slot: 'window',
    metallic: 0.24,
    roughness: 0.29,
  },
  court: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.89 },
};
const silver = [0.75, 0.79, 0.78],
  steel = [0.57, 0.63, 0.64],
  white = [0.85, 0.88, 0.85];
const concrete = [0.53, 0.54, 0.51],
  glass = [0.13, 0.26, 0.31],
  seat = [0.22, 0.37, 0.5];
const mint = [0.2, 0.47, 0.35],
  blue = [0.21, 0.41, 0.52];
const tau = 2 * Math.PI;
const mix = (a, b, t) => a + (b - a) * t;
const tint = (rgb, f) => rgb.map((x) => x * f);
const ring = (a, x, z, y) => [x * Math.cos(a), y, z * Math.sin(a)];
const radial = (a) => [Math.cos(a), 0, Math.sin(a)];
function surface(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}

function enclosure(out, segments, tier) {
  for (let i = 0; i < segments; i++) {
    const a = (i * tau) / segments,
      b = ((i + 1) * tau) / segments;
    const dir = radial((a + b) / 2);
    const grade = (t) => ring(t, 89, 87, 0),
      rim = (t) => ring(t, 91.2, 89.2, 2.6);
    const deck = (t) => ring(t, 84, 82, 2.6),
      low = (t) => ring(t, 79, 77, 14.8),
      high = (t) => ring(t, 83, 81, 29.7);
    surface(out, 'base', [grade(a), grade(b), rim(b), rim(a)], dir, concrete);
    surface(out, 'base', [rim(a), rim(b), deck(b), deck(a)], [0, 1, 0], concrete);
    surface(
      out,
      'glass',
      [deck(a), deck(b), low(b), low(a)],
      dir,
      tint(glass, 0.94 + 0.034 * (i % 5)),
    );
    surface(
      out,
      'glass',
      [low(a), low(b), high(b), high(a)],
      dir,
      tint(glass, 1.1 + 0.025 * (i % 5)),
    );
    const trim = (t) => ring(t, 80, 78, 15.2);
    surface(out, 'lattice', [low(a), low(b), trim(b), trim(a)], dir, steel);
    const pa = ring(a, 82.9, 80.9, 25.8),
      pb = ring(b, 82.9, 80.9, 25.8);
    const pc = ring(b, 84, 82, 26.5),
      pd = ring(a, 84, 82, 26.5);
    surface(out, 'lattice', [pa, pb, pc, pd], dir, steel);
    if (tier === 0) continue;
    const t = a + 0.04 * (b - a),
      u = a + 0.11 * (b - a);
    surface(
      out,
      'lattice',
      [
        ring(t, 84.15, 82.15, 2.6),
        ring(u, 84.15, 82.15, 2.6),
        ring(u, 83.1, 81.1, 29.65),
        ring(t, 83.1, 81.1, 29.65),
      ],
      dir,
      steel,
    );
  }
}
function spirals(out, tier) {
  const strips = [18, 32, 48][tier],
    length = [4, 10, 17][tier];
  for (let i = 0; i < strips; i++) {
    const start = (i * tau) / strips;
    const t0 = (i % 2) * 0.012;
    const point = (r, side) => {
      const a = start + (0.3 + t0) * r + side * (0.016 + 0.021 * r);
      const pitch = Math.sin(3 * a + 0.3);
      return ring(a, 82.3 + 6.8 * r, 80.3 + 6.8 * r, 8 + 24.2 * r + 2.1 * r * pitch);
    };
    for (let j = 0; j < length; j++) {
      const a = j / length,
        b = (j + 1) / length;
      surface(
        out,
        'lattice',
        [point(a, -1), point(a, 1), point(b, 1), point(b, -1)],
        radial(start + 0.16),
        tint(white, 0.92 + 0.032 * (i % 4)),
      );
    }
  }
}
function roofPoint(a, r, yBias = 0) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const inner = [
    Math.sign(c) * Math.sqrt(Math.abs(c)) * 37,
    Math.sign(s) * Math.sqrt(Math.abs(s)) * 47,
  ];
  const distortion = 2.2 * Math.sin(a * 3 + 0.3);
  const y = 34.3 + 7.8 * Math.sin(Math.PI * r * 0.86) + distortion * r + yBias;
  return [mix(inner[0], 89.4 * c, r), y, mix(inner[1], 87.4 * s, r)];
}
function crown(out, segments, rows, tier) {
  for (let i = 0; i < segments; i++) {
    const a = (i * tau) / segments,
      b = ((i + 1) * tau) / segments;
    for (let j = 0; j < rows; j++) {
      const r = j / rows,
        s = (j + 1) / rows;
      const p = [roofPoint(a, r), roofPoint(b, r), roofPoint(b, s), roofPoint(a, s)];
      surface(out, 'silver', p, [0, 1, 0], tint(silver, 0.97 + 0.015 * (j % 4)));
      if (tier === 2)
        surface(
          out,
          'silver',
          p.map(([x, y, z]) => [x, y - 0.86, z]),
          [0, -1, 0],
          tint(steel, 0.88),
        );
      if (j === 0)
        surface(
          out,
          'lattice',
          [roofPoint(a, r), roofPoint(b, r), roofPoint(b, r, -0.9), roofPoint(a, r, -0.9)],
          radial((a + b) / 2).map((x) => -x),
          white,
        );
      if (j === rows - 1)
        surface(
          out,
          'lattice',
          [roofPoint(a, s), roofPoint(b, s), roofPoint(b, s, -1.54), roofPoint(a, s, -1.54)],
          radial((a + b) / 2),
          steel,
        );
    }
  }
  for (const sign of [-1, 1]) {
    const point = (x, z) => [x, 35 + 3.6 * (1 - (x * x) / (40 * 40)), sign * z];
    const n = [3, 9, 20][tier];
    for (let i = 0; i < n; i++) {
      const x = -39 + (78 * i) / n,
        u = -39 + (78 * (i + 1)) / n;
      surface(
        out,
        'silver',
        [point(x, 40), point(u, 40), point(u, 52), point(x, 52)],
        [0, 1, 0],
        tint(white, 0.92 + 0.028 * (i % 4)),
      );
    }
  }
}
function seating(out, segments, rows) {
  for (let i = 0; i < segments; i++) {
    const a = (i * tau) / segments,
      b = ((i + 1) * tau) / segments;
    for (let j = 0; j < rows; j++) {
      const r = j / rows,
        t = (j + 1) / rows;
      const foot = (p) => ring(p, 14 + 55 * r, 24 + 45 * r, 2.75 + 24 * t);
      const back = (p) => ring(p, 14 + 55 * t, 24 + 45 * t, 2.75 + 24 * t);
      const low = ([x, y, z]) => [x, y - 24 / rows, z];
      surface(
        out,
        'seats',
        [foot(a), foot(b), back(b), back(a)],
        [0, 1, 0],
        tint(seat, (i % 7 === 0 ? 0.69 : 1) + 0.035 * (j % 4)),
      );
      surface(
        out,
        'seats',
        [foot(a), foot(b), low(foot(b)), low(foot(a))],
        radial((a + b) / 2).map((x) => -x),
        tint(seat, 0.73),
      );
    }
  }
}
function lines(out, tier) {
  box(out, 'court', [-22, 0, -30], [22, 2.59, 30], mint);
  box(out, 'court', [-6.4, 2.59, -12.8], [6.4, 2.64, 12.8], blue);
  if (tier === 0) return;
  for (const x of [-5.485, -4.115, 4.115, 5.485])
    box(out, 'court', [x - 0.036, 2.64, -11.885], [x + 0.036, 2.67, 11.885], white);
  for (const z of [-11.885, -6.4, 6.4, 11.885])
    box(out, 'court', [-5.49, 2.64, z - 0.039], [5.49, 2.67, z + 0.039], white);
  box(out, 'court', [-0.028, 2.64, -6.4], [0.028, 2.67, 6.4], white);
  box(out, 'lattice', [-6.1, 2.67, -0.03], [6.1, 3.57, 0.03], steel);
}
function build(out, tier) {
  const segments = [14, 32, 76][tier];
  enclosure(out, segments, tier);
  spirals(out, tier);
  crown(out, segments, [2, 5, 10][tier], tier);
  seating(out, segments, [2, 9, 16][tier]);
  lines(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
