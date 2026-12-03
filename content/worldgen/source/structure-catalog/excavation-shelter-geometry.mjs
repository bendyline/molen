import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  ash: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  adobe: { slot: 'wall', graph: 'earth_rammed', roughness: 0.96 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.8 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.92 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
};
const soil = rgb('a1927b'),
  sand = rgb('b8a484'),
  brick = rgb('a48b6e'),
  dark = rgb('565b54');
const stone = rgb('aca18c'),
  white = rgb('c3c7bb'),
  deck = rgb('a09e91');
const add = ([x, z], [a, b], w) => [x + a * w, z + b * w];
const dot = (p, o, a) => (p[0] - o[0]) * a[0] + (p[1] - o[1]) * a[1];
const position = (F, u, v) => add(add(F.origin, F.axis, u), F.cross, v);
function cap(out, slot, r, y, tone, holes = []) {
  if (
    !out.addCap(
      slot,
      'metric:uv',
      r,
      holes,
      typeof y === 'function' ? y : () => y,
      [0, 1, 0],
      (p) => p,
      tone,
    )
  )
    throw Error('Could not triangulate the exposed excavation');
}
function roofHeight(s, v) {
  const [, , l, h] = s.bounds;
  const t = (v - l) / (h - l);
  const a = s.kind === 'twin' ? Math.abs(((2 * t) % 1) - 0.5) * 2 : Math.abs(2 * t - 1);
  const wave = s.kind === 'gable' ? 1 - a : Math.sqrt(Math.max(0, 1 - a * a));
  return s.eave + (s.peak - s.eave) * Math.max(0, wave);
}
function roof(out, s, detail) {
  const h = (p) => roofHeight(s, dot(p, s.origin, s.cross));
  const todo = detail > 0 && s.kind === 'barrel' ? s.roofQuads : s.partitions;
  for (const [i, pieces] of todo.entries())
    for (const [ring, ...holes] of pieces)
      cap(out, 'roof', ring, h, i % 2 === 0 ? white : deck, holes);
  const [u, v, l, k] = s.bounds;
  const f = facade(position(s, 0, 0), s.axis),
    y = s.eave;
  const cols = detail ? Math.max(2, Math.ceil((v - u) / 9.64)) : 2;
  const color = s.kind === 'gable' ? stone : dark;
  for (const z of [l + 0.38, k - 0.38]) {
    fbox(out, 'steel', f, u + 0.19, v - 0.19, y - 0.19, y + 0.03, z - 0.07, z + 0.075, color);
    for (let i = 0; i <= cols; i++) {
      const a = u + 0.41 + ((v - u - 0.82) * i) / cols;
      fbox(out, 'steel', f, a - 0.11, a + 0.11, s.grade - 0.08, y, z - 0.11, z + 0.11, color);
      if (detail > 1)
        fbox(
          out,
          'stone',
          f,
          a - 0.24,
          a + 0.24,
          s.grade - 0.12,
          s.grade + 0.29,
          z - 0.24,
          z + 0.24,
          stone,
        );
    }
  }
  if (detail) {
    const spans = s.kind === 'gable' ? 4 : 8;
    for (let j = 0; j <= cols; j++) {
      const u0 = u + 0.35 + ((v - u - 0.7) * j) / cols;
      fbox(out, 'steel', f, u0 - 0.053, u0 + 0.053, y - 0.37, y - 0.26, l + 0.38, k - 0.38, color);
      for (let i = 0; i < spans; i++) {
        const a = l + 0.38 + ((k - l - 0.76) * i) / spans,
          b = l + 0.38 + ((k - l - 0.76) * (i + 1)) / spans;
        const Y = roofHeight(s, a) - 0.065,
          H = roofHeight(s, b) - 0.065;
        quad4(
          out,
          'steel',
          f.P(u0 - 0.068, Y - 0.14, a),
          f.P(u0 - 0.068, H - 0.14, b),
          f.P(u0 - 0.068, H, b),
          f.P(u0 - 0.068, Y, a),
          color,
        );
        quad4(
          out,
          'steel',
          f.P(u0 + 0.068, H - 0.14, b),
          f.P(u0 + 0.068, Y - 0.14, a),
          f.P(u0 + 0.068, Y, a),
          f.P(u0 + 0.068, H, b),
          color,
        );
      }
      if (detail > 1) {
        for (let i = 1; i < spans; i++) {
          const v0 = l + 0.38 + ((k - l - 0.76) * i) / spans;
          const high = roofHeight(s, v0) - 0.09;
          fbox(
            out,
            'steel',
            f,
            u0 - 0.029,
            u0 + 0.029,
            y - 0.27,
            high + 0.04,
            v0 - 0.036,
            v0 + 0.036,
            dark,
          );
        }
      }
    }
  }
}

function openCut(out, s, detail) {
  cap(out, 'ash', s.pit, s.floor, soil);
  cap(out, 'deck', s.ring, s.grade - 0.045, deck, [s.pit]);
  const r = outwardRing(s.pit).reverse();
  for (const [i, p] of r.entries()) {
    const f = wallFace(p, r[(i + 1) % r.length]),
      n = f.length;
    fbox(out, 'ash', f, 0, n, s.floor - 0.3, s.grade - 0.1, -0.48, 0, soil);
    if (!detail) continue;
    fbox(out, 'steel', f, 0.08, n - 0.08, s.grade + 0.82, s.grade + 0.89, -0.19, -0.11, dark);
    if (detail > 1)
      fbox(out, 'steel', f, 0.08, n - 0.08, s.grade + 0.44, s.grade + 0.49, -0.19, -0.12, dark);
    const count = Math.ceil(n / (detail > 1 ? 2.35 : 4.9));
    for (let j = 0; j < count; j++) {
      const u = (n * j) / count + 0.085;
      fbox(
        out,
        'steel',
        f,
        u - 0.032,
        u + 0.032,
        s.grade - 0.048,
        s.grade + 0.85,
        -0.19,
        -0.11,
        dark,
      );
    }
  }
  for (const [i, t] of s.trenches.entries()) {
    extrude(out, 'ash', t.ring, s.floor - 0.3, s.floor + t.upper, sand);
    if (!detail) continue;
    const f = wallFace(t.ring[0], t.ring[1]);
    for (let j = 0; j < (detail > 1 ? 5 : 3); j++) {
      const u = f.length * (0.15 + (j % 3) * 0.29);
      const v = 0.4 + (j >= 3 ? 1.16 : 0.1);
      const w = 0.38 + 0.16 * Math.cos(i + j * 1.91);
      const upper = s.floor + t.upper + 0.18 + 0.16 * Math.sin(j * 1.91);
      fbox(
        out,
        'adobe',
        f,
        u - w,
        u + w,
        s.floor + t.upper - 0.06,
        upper,
        v - 0.26,
        v + 0.3,
        brick,
      );
    }
  }
}
function remains(out, s, detail) {
  for (const p of s.remain) {
    const H = p.height;
    if (p.type === 'bath') {
      const radius = Math.min(...p.radius);
      lathe(
        out,
        'adobe',
        [p.center[0], s.floor, p.center[1]],
        [
          [radius * 0.9, 0],
          [radius, H * 0.22],
          [radius * 0.95, H * 0.61],
          [radius * 0.53, H],
          [0, H * 1.06],
        ],
        detail > 1 ? 18 : 8,
        brick,
      );
      continue;
    }
    const r = outwardRing(p.footprint);
    cap(out, 'adobe', r, s.floor + 0.15, brick);
    for (const [i, q] of r.entries()) {
      const f = wallFace(q, r[(i + 1) % r.length]);
      const stretch = f.length;
      const h = s.floor + H * (i % 3 === 0 ? 1 : 0.76);
      if (i === 1 && stretch > 2) {
        fbox(out, 'adobe', f, 0, stretch * 0.41, s.floor, h, -0.48, 0, sand);
        fbox(out, 'adobe', f, stretch * 0.58, stretch, s.floor, h, -0.48, 0, brick);
      } else {
        const n = detail > 1 ? 3 : 1;
        for (let j = 0; j < n; j++) {
          const u = (stretch * j) / n,
            U = (stretch * (j + 1)) / n;
          fbox(
            out,
            'adobe',
            f,
            u,
            U,
            s.floor,
            h + H * 0.052 * Math.cos(i * 0.7 + j),
            -0.47,
            0,
            i % 2 === 0 ? sand : brick,
          );
        }
      }
    }
    if (detail > 1 && p.type === 'room') {
      const f = facade(p.center, p.axis);
      fbox(
        out,
        'adobe',
        f,
        -p.radius[0] * 0.8,
        p.radius[0] * 0.8,
        s.floor,
        s.floor + 0.32,
        -0.5,
        0.11,
        sand,
      );
    }
  }
}

export function buildExcavation(mesh, s, detail) {
  const out = withFootprintCaps(mesh);
  for (const shelter of s.shells) {
    openCut(out, shelter, detail);
    remains(out, shelter, detail);
    roof(out, shelter, detail);
  }
}
