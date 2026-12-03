import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };

export const surfaces = {
  joint: surface('wall', 'stone_limestone_weathered', 0.99),
  stone: surface('trim', 'stone_limestone_raw', 0.96),
  crown: surface('foundation', 'stone_limestone_weathered', 0.98),
};
const colors = palette({
  stone: '80766a',
  ochre: '8e7758',
  ash: '777c73',
  honey: '997e61',
  joint: '655d51',
  inset: '62584c',
  crown: '948575',
  weathered: '766b5c',
});
const mixColor = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const value = (i, j, k) =>
  ((43 * (i + 9) ** 2 + 31 * (j + 13) ** 2 + 59 * (k + 81) ** 2 + 397 * i + 113 * j) % 991) / 990;
const between = (p, q, t) => p.map((x, i) => mix(x, q[i], t));
const span = (samples, t) => {
  const u = Math.min(samples.length - 1, Math.max(0, t * (samples.length - 1)));
  const i = Math.min(Math.floor(u), samples.length - 2);
  return mix(samples[i], samples[i + 1], u - i);
};

function stoneFace(out, f, a, b, bottom, topA, topB, index, level) {
  const { p, facing, rough, metres } = f;
  const spanLength = (b - a) * metres;
  const top = (topA + topB) / 2;
  const courses = Math.max(1, Math.ceil((top - bottom) / (rough ? 0.37 : 0.41)));
  const shift = (t, y) =>
    y + ((mix(topA, topB, (t - a) / (b - a)) - top) * (y - bottom)) / (top - bottom);
  const stonePoint = (t, y, d) => p(t, shift(t, y), d);
  for (let row = 0; row < courses; row++) {
    const low = mix(bottom, top, row / courses);
    const high = mix(bottom, top, (row + 1) / courses);
    const repeat = rough ? 0.67 : 0.9 - (0.2 * row) / courses;
    const count = Math.max(1, Math.ceil(spanLength / (level === 2 ? repeat * 1.47 : repeat)));
    let last = a;
    for (let i = 0; i < count; i++) {
      const rng = value(i, row, index);
      const sway = i === count - 1 ? 0 : 0.28 * (rng - 0.5) + (row % 2 ? 0.2 : -0.15);
      const s = last;
      const t = mix(a, b, (i + 1 + sway) / count);
      last = t;
      const margin = Math.min((t - s) * 0.07, 0.008 / metres);
      const d = Math.min((t - s) * 0.23, (rough ? 0.11 : 0.052) / metres);
      const left = s + margin;
      const right = t - margin;
      const y0 = low + 0.023;
      const y1 = high - 0.015;
      const wobble = (value(i, index, row + 12) - 0.5) * (rough ? 0.08 : 0.03);
      const chamfer = (rough ? 0.24 : 0.12) * (y1 - y0);
      const stone = rng > 0.53 ? colors.ochre : colors.ash;
      const tint = mixColor(colors.stone, stone, 0.17 + rng * 0.52);
      const rim = [
        [left + d, y0 + wobble],
        [right - d, y0 - wobble],
        [right, y0 + chamfer],
        [right - d * 0.4, y1 - chamfer],
        [right - d * 1.28, y1 + wobble],
        [left + d * 0.64, y1 - wobble],
        [left, y1 - chamfer],
        [left, y0 + chamfer],
      ];
      if (level === 3) {
        const center = [mix(left, right, 0.5), (y0 + y1) / 2];
        const outer = rim.map(([t, y]) => stonePoint(t, y, 0.014));
        const inner = rim.map(([t, y]) =>
          stonePoint(mix(t, center[0], 0.15), mix(y, center[1], 0.15), rough ? 0.075 : 0.055),
        );
        for (let k = 0; k < rim.length; k++) {
          const next = (k + 1) % rim.length;
          face(
            out,
            'stone',
            [outer[k], outer[next], inner[next], inner[k]],
            facing,
            mixColor(tint, k >= 3 && k <= 6 ? colors.honey : colors.joint, 0.19),
          );
        }
        face(out, 'stone', inner, facing, tint);
      } else {
        const front = rim.map(([t, y]) => stonePoint(t, y, rough ? 0.045 : 0.027));
        face(out, 'stone', front, facing, tint);
      }
    }
  }
}

function skin(out, info, a, b, lo, hi, index, level) {
  const { p, facing, rough } = info;
  const t = b;
  const topAt = typeof hi === 'function' ? hi : () => hi;
  const tint = level < 2 ? mixColor(colors.stone, colors.ochre, rough ? 0.42 : 0.21) : colors.joint;
  face(out, 'joint', [p(a, lo), p(t, lo), p(t, topAt(t)), p(a, topAt(a))], facing, tint);
  if (level >= 2) {
    const start = topAt(a) - 0.028;
    const end = topAt(b) - 0.028;
    if (Math.min(start, end) > lo + 0.1) stoneFace(out, info, a, b, lo, start, end, index, level);
  }
}

function wall(out, w, index, level) {
  const { a, b, width, height, grade, finish, interiorNiches } = w;
  const metres = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const normal = [(b[1] - a[1]) / metres, (a[0] - b[0]) / metres];
  const top = (t) => span(height, t) + (level < 2 ? 0 : 0.052 * Math.sin(t * metres * 3.2 + index));
  const beveledWidth = (y) => width * 0.5 - 0.062 * Math.min(3, Math.max(0, y));
  const point = (sign, t, y, dx = 0) => {
    const center = between(a, b, t);
    const offset = sign * (beveledWidth(y) + dx);
    return [center[0] + normal[0] * offset, span(grade, t) + y, center[1] + normal[1] * offset];
  };
  const minY = -0.36;
  const segments = Math.max(2, Math.ceil(metres / (level < 2 ? 4.1 : 2.35)));
  const cuts = new Set(Array.from({ length: 1 + segments }, (_, i) => i / segments));
  const pockets =
    level === 0
      ? []
      : interiorNiches.map((t) => {
          const d = 0.245 / metres;
          return [t - d, t + d];
        });
  for (const [l, r] of pockets) {
    for (const k of cuts) if (k > l && k < r) cuts.delete(k);
    cuts.add(l);
    cuts.add(r);
  }
  const stations = [...cuts].sort((l, r) => l - r);
  for (const sign of [-1, 1]) {
    const p = (t, y, d = 0) => point(sign, t, y, d);
    const info = {
      p,
      facing: [sign * normal[0], 0, sign * normal[1]],
      rough: finish === 'rough',
      metres,
    };
    for (let i = 0; i < stations.length - 1; i++) {
      const l = stations[i],
        r = stations[i + 1];
      const niche = sign === -1 && pockets.some(([a, b]) => l === a && r === b);
      if (!niche) {
        skin(out, info, l, r, minY, top, index + i * 13, level);
        continue;
      }
      const lo = 0.75,
        hi = 1.37,
        inset = -0.255;
      const splay = 0.07 / metres;
      const tl = l + splay,
        tr = r - splay;
      skin(out, info, l, r, minY, lo, index + i * 13, level);
      skin(out, info, l, r, hi, top, index + i * 13, level);
      face(
        out,
        'joint',
        [p(l, lo), p(tl, hi), p(tl, hi, inset), p(l, lo, inset)],
        info.facing,
        colors.weathered,
      );
      face(
        out,
        'joint',
        [p(r, lo), p(r, lo, inset), p(tr, hi, inset), p(tr, hi)],
        info.facing,
        colors.weathered,
      );
      face(out, 'stone', [p(l, hi), p(tl, hi), p(l, lo)], info.facing, colors.stone);
      face(out, 'stone', [p(r, hi), p(r, lo), p(tr, hi)], info.facing, colors.stone);
      face(
        out,
        'joint',
        [p(l, lo, inset), p(r, lo, inset), p(tr, hi, inset), p(tl, hi, inset)],
        info.facing,
        colors.inset,
      );
      face(out, 'stone', [p(l, lo), p(r, lo), p(r, lo, inset), p(l, lo, inset)], up, colors.crown);
      face(
        out,
        'stone',
        [p(tl, hi), p(tl, hi, inset), p(tr, hi, inset), p(tr, hi)],
        up.map((n) => -n),
        colors.joint,
      );
    }
  }
  for (let i = 0; i < stations.length - 1; i++) {
    const s = stations[i],
      t = stations[i + 1];
    const subdivisions = level >= 2 ? Math.max(1, Math.ceil(((t - s) * metres) / 0.68)) : 1;
    for (let k = 0; k < subdivisions; k++) {
      const l = mix(s, t, k / subdivisions),
        r = mix(s, t, (k + 1) / subdivisions);
      const h = mix(top(s), top(t), k / subdivisions);
      const g = mix(top(s), top(t), (k + 1) / subdivisions);
      const A = point(1, l, h),
        B = point(1, r, g),
        C = point(-1, r, g),
        D = point(-1, l, h);
      const tint = mixColor(colors.crown, colors.weathered, 0.1 + 0.35 * value(index, i, k));
      face(out, 'crown', [A, B, C], up, tint);
      face(out, 'crown', [A, C, D], up, tint);
      if (level < 2 || (r - l) * metres < 0.2) continue;
      const shift = value(i, k, index + 4);
      const crest = (u, v, n) => {
        const t = mix(l, r, u);
        const y = mix(h, g, u) + n;
        return between(point(-1, t, y), point(1, t, y), v);
      };
      const height = 0.05 + 0.11 * shift;
      const offsets = [
        [0.043, 0.1 + 0.12 * shift],
        [0.86, 0.095],
        [0.97, 0.31],
        [0.93, 0.77 + 0.15 * shift],
        [0.12, 0.94],
        [0.045, 0.73],
      ];
      const rim = offsets.map(([u, v]) => crest(u, v, -0.025));
      const peaks = offsets.map(([u, v], k) =>
        crest(mix(u, 0.5, 0.17), mix(v, 0.51, 0.11), height * (0.74 + 0.25 * value(k, i, index))),
      );
      const stone = mixColor(colors.crown, colors.stone, 0.2 + 0.46 * shift);
      for (let k = 0; k < offsets.length; k++) {
        const next = (k + 1) % offsets.length;
        const n = between(peaks[k], peaks[next], 0.5).map((x, n) => x - crest(0.5, 0.5, height)[n]);
        face(out, 'stone', [rim[k], rim[next], peaks[next]], n, stone);
        face(out, 'stone', [rim[k], peaks[next], peaks[k]], n, stone);
        face(out, 'stone', [peaks[k], peaks[next], crest(0.5, 0.51, height * 0.95)], up, stone);
      }
    }
  }
  for (const t of [0, 1]) {
    const facing = [(b[0] - a[0]) * (2 * t - 1), 0, (b[1] - a[1]) * (2 * t - 1)];
    face(
      out,
      'stone',
      [point(1, t, minY), point(-1, t, minY), point(-1, t, top(t)), point(1, t, top(t))],
      facing,
      colors.stone,
    );
  }
}

function sill(out, item) {
  const [u, v] = plan.wallPlanFrame;
  const [x, z] = item.point;
  const p = (a, y, b) => [x + u[0] * a + v[0] * b, item.grade + y, z + u[1] * a + v[1] * b];
  const pair = [-item.width / 2, item.width / 2],
    length = item.depth / 2;
  const A = p(pair[0], 0.09, -length),
    B = p(pair[1], 0.09, -length),
    C = p(pair[1], 0.11, length),
    D = p(pair[0], 0.1, length);
  face(out, 'stone', [A, B, C], up, colors.crown);
  face(out, 'stone', [A, C, D], up, colors.crown);
  face(
    out,
    'stone',
    [B, C, p(pair[1], -0.095, length), p(pair[1], -0.095, -length)],
    [u[0], 0, u[1]],
    colors.stone,
  );
}

function looseStones(out, level) {
  for (const [
    index,
    {
      point: [x, z],
      ground,
      number,
    },
  ] of plan.scatteredStones.entries()) {
    for (let k = 0; k < number; k++) {
      if (level === 2 && k > 0) continue;
      const r = 0.13 + 0.15 * value(k, index, 9),
        cx = x + (value(k, index, 5) - 0.5) * 0.84,
        cz = z + (value(k, index, 3) - 0.5) * 0.8;
      const outline = [
        [-1, -0.42],
        [-0.3, -0.82],
        [0.76, -0.61],
        [0.92, 0.07],
        [0.33, 0.83],
        [-0.67, 0.62],
      ].map(([u, v]) => [cx + r * u, ground - 0.04, cz + r * v]);
      const top = [cx + r * 0.12, ground + 0.115 + r * 0.36, cz - 0.06];
      for (let i = 0; i < outline.length; i++) {
        face(
          out,
          'stone',
          [outline[i], outline[(i + 1) % outline.length], top],
          up,
          mixColor(colors.weathered, colors.crown, 0.22 + 0.57 * value(i, k, index)),
        );
      }
    }
  }
}

function build(out, level) {
  for (const [i, w] of plan.walls.entries()) wall(out, w, i, level);
  for (const item of plan.steps) sill(out, item);
  if (level >= 2) looseStones(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
