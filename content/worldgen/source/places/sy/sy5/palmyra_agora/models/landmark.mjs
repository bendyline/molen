import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  ashlar: surface('wall', 'stone_limestone', 0.94),
  weathered: surface('foundation', 'stone_limestone_weathered', 0.97),
  raw: surface('trim', 'stone_limestone_raw', 0.96),
};
const colors = palette({
  sand: 'ceb293',
  warm: 'c09a70',
  rind: 'ada293',
  pale: 'ded0ba',
  chalk: 'e7ddc9',
  dry: 'c5b8a3',
  shade: 'a69b82',
  wash: 'c5ac9a',
});
const tone = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const grain = (n) => 0.5 + 0.5 * Math.sin(12.139 * n + 3.57);
const down = up.map((v) => -v);

function ground(x, z) {
  const {
    origin: [ox, oz],
    step,
    resolution: n,
    values,
  } = site.footingGrid;
  const u = (x - ox) / step;
  const v = (z - oz) / step;
  const i = Math.floor(u);
  const j = Math.floor(v);
  const k = j * n + i;
  return mix(
    mix(values[k], values[k + 1], u - i),
    mix(values[k + n], values[k + n + 1], u - i),
    v - j,
  );
}

function frame(index) {
  const [x, z] = site.outline[index];
  const [u, v] = site.outline[(index + 1) % 4];
  const length = Math.hypot(u - x, v - z);
  const dx = (u - x) / length;
  const dz = (v - z) / length;
  return {
    length,
    point: (t, y, off = 0) => [mix(x, u, t) + dz * off, y, mix(z, v, t) - dx * off],
    out: [-dz, 0, dx],
    along: [dx, 0, dz],
  };
}

function topAt(wall, t) {
  const i = wall.profile.findIndex(([f]) => f >= t);
  if (i <= 0) return wall.profile[Math.max(i, 0)][1];
  const [a, low] = wall.profile[i - 1];
  const [b, high] = wall.profile[i];
  return mix(low, high, (t - a) / (b - a));
}

function wallPanels(out, wall, level) {
  const f = frame(wall.side);
  const k = wall.thickness * 0.5;
  const inner = f.out.map((v) => -v);
  const back = f.along.map((v) => -v);
  const g = (t, off = 0) => {
    const [x, , z] = f.point(t, 0, off);
    return ground(x, z);
  };
  const targets = new Set([0, 1]);
  for (const [t] of wall.profile) targets.add(t);
  for (const [a, b] of wall.portals) {
    targets.add(a);
    targets.add(b);
  }
  const edges = [...targets].sort((a, b) => a - b);
  const spans = [];
  for (let i = 1; i < edges.length; i += 1) {
    const a = edges[i - 1];
    const b = edges[i];
    const subdivisions =
      level === 0 ? 1 : Math.ceil(((b - a) * f.length) / (level === 1 ? 4.5 : 2.6));
    const opening = wall.portals.find(([lo, hi]) => a >= lo - 1e-8 && b <= hi + 1e-8);
    const lo = opening ? opening[2] : -0.72;
    if (lo === null) continue;
    for (let j = 0; j < subdivisions; j += 1)
      spans.push([mix(a, b, j / subdivisions), mix(a, b, (j + 1) / subdivisions), lo]);
  }
  spans.forEach(([a, b, lo], i) => {
    const height = (t) => {
      const base = topAt(wall, t);
      const intactCornice = wall.cornice && t > wall.cornice[0] && t < wall.cornice[1];
      const chip =
        level >= 2 && !intactCornice && t > 0.009 && t < 0.991
          ? (grain(t * 31 + wall.side) - 0.5) * 0.69
          : 0;
      return Math.max(base + chip, lo + 0.43);
    };
    const p = (t, h, off) => f.point(t, g(t, off) + h, off);
    const hi = [height(a), height(b)];
    const base = [p(a, lo, -k), p(b, lo, -k), p(a, lo, k), p(b, lo, k)];
    const crest = [
      p(a, hi[0], -k * 0.89),
      p(b, hi[1], -k * 0.89),
      p(a, hi[0], k * 0.89),
      p(b, hi[1], k * 0.89),
    ];
    const col = tone(colors.sand, colors.dry, grain(i * 0.22 + wall.side) * 0.45);
    face(out, 'ashlar', [base[0], base[1], crest[1], crest[0]], f.out, col);
    face(out, 'ashlar', [base[2], crest[2], crest[3], base[3]], inner, col);
    face(
      out,
      'raw',
      [crest[0], crest[1], crest[3], crest[2]],
      up,
      tone(colors.pale, colors.shade, grain(i) * 0.42),
    );
    if (i === 0 || a - spans[i - 1][1] > 1e-7 || lo !== spans[i - 1][2])
      face(out, 'weathered', [base[0], crest[0], crest[2], base[2]], back, colors.rind);
    if (i === spans.length - 1 || spans[i + 1][0] - b > 1e-7 || lo !== spans[i + 1][2])
      face(out, 'weathered', [base[1], base[3], crest[3], crest[1]], f.along, colors.rind);
    if (lo > 0) face(out, 'weathered', [base[0], base[2], base[3], base[1]], down, colors.dry);
  });

  if (level > 0) {
    if (wall.cornice) {
      const [a, b] = wall.cornice;
      for (const [bottom, rise, spread] of [
        [-0.39, 0.13, 0.14],
        [-0.21, 0.11, 0.22],
        [-0.07, 0.2, 0.26],
      ]) {
        const subdivisions = Math.ceil(((b - a) * f.length) / 3);
        for (let j = 0; j < subdivisions; j += 1) {
          const t0 = mix(a, b, j / subdivisions);
          const t1 = mix(a, b, (j + 1) / subdivisions);
          for (const sign of [-1, 1]) {
            const off = sign * (k * 0.95 + spread);
            const p = (t, y) => f.point(t, g(t, off) + topAt(wall, t) + bottom + y, off);
            face(
              out,
              'ashlar',
              [p(t0, 0), p(t1, 0), p(t1, rise), p(t0, rise)],
              sign < 0 ? f.out : inner,
              colors.pale,
            );
            const q = (t) =>
              f.point(t, g(t, off) + topAt(wall, t) + bottom + rise, off - sign * 0.38);
            face(out, 'raw', [p(t0, rise), p(t1, rise), q(t1), q(t0)], up, colors.dry);
          }
        }
      }
    }

    for (const [i, [a, b, h]] of wall.portals.entries()) {
      if (h === null || (wall.side !== 2 && level === 1)) continue;
      const offset = 0.19;
      const band = 0.28 / f.length;
      const steps = level === 1 ? 3 : 5;
      for (const sign of [-1, 1]) {
        const off = sign * (k + offset);
        const normal = sign === -1 ? f.out : inner;
        const p = (t, y) => f.point(t, g(t) + y, off);
        for (const [x, y] of [
          [a - band, a],
          [b, b + band],
        ]) {
          for (let j = 0; j < steps; j += 1) {
            const p0 = (h * j) / steps + 0.024;
            const p1 = (h * (j + 1)) / steps - 0.021;
            face(
              out,
              'ashlar',
              [p(x, p0), p(y, p0), p(y, p1), p(x, p1)],
              normal,
              tone(colors.sand, colors.pale, grain(j + i) * 0.66),
            );
          }
        }
        face(
          out,
          'ashlar',
          [p(a - band, h), p(b + band, h), p(b + band, h + 0.28), p(a - band, h + 0.28)],
          normal,
          colors.pale,
        );
        const q = (t, y) => f.point(t, g(t) + y, sign * k * 0.85);
        face(
          out,
          'raw',
          [
            p(a - band, h + 0.28),
            p(b + band, h + 0.28),
            q(b + band, h + 0.28),
            q(a - band, h + 0.28),
          ],
          up,
          colors.pale,
        );
        face(out, 'weathered', [p(a, 0.04), p(a, h), q(a, h), q(a, 0.04)], f.along, colors.dry);
        face(
          out,
          'weathered',
          [p(b, 0.04), q(b, 0.04), q(b, h), p(b, h)],
          f.along.map((v) => -v),
          colors.dry,
        );
      }
    }
  }
  if (level >= 2) {
    stoneFaces(out, wall, f, g, k, inner, level);
    for (const [i, [a, b, lo]] of spans.entries()) {
      const t = (a + b) * 0.5;
      const col = grain(i * 2.93 + wall.side);
      const height = topAt(wall, t);
      if (lo >= 0 || col < 0.3 || (wall.cornice && t < wall.cornice[1]) || height < 0.26) continue;
      const [x, y, z] = f.point(t, g(t) + height - 0.22, (grain(i * 0.23) - 0.5) * k);
      stone(
        out,
        x,
        z,
        y,
        (b - a) * f.length * (0.46 + 0.23 * col),
        k * (0.84 + 0.45 * col),
        0.25 + 0.31 * col,
        Math.atan2(f.along[2], f.along[0]) + (col - 0.5) * 0.32,
        tone(colors.dry, colors.chalk, col * 0.63),
        level === 3,
      );
    }
  }
}

function stoneFaces(out, wall, f, g, k, inner, level) {
  const course = level === 2 ? 0.64 : 0.49;
  const rows = Math.ceil(Math.max(...wall.profile.map(([, h]) => h)) / course);
  const width = level === 2 ? 1.41 : 1.12;
  const slot = 'ashlar';
  for (let i = 0; i < rows; i += 1) {
    const lo = i * course + 0.024;
    const hi = (i + 1) * course - 0.037;
    let a = (i % 2 === 0 ? 0.02 : -0.5 * width) / f.length;
    let j = 0;
    while (a < 0.9998) {
      const f0 = Math.max(a + 0.027 / f.length, 0.0002);
      const f1 = Math.min(a + (width + 0.43 * (grain(j + i * 1.23) - 0.5)) / f.length, 0.9999);
      const insideOpening = wall.portals.some(
        ([start, end, h]) =>
          f0 < end + 0.2 / f.length && f1 > start - 0.2 / f.length && (h === null || lo < h + 0.28),
      );
      if (f0 < f1 && !insideOpening && hi + 0.03 < Math.min(topAt(wall, f0), topAt(wall, f1))) {
        for (const sign of [-1, 1]) {
          const variation = grain(j + i * 3.22 + sign * 2.07);
          const off = sign * (k - 0.026 + 0.07 * variation);
          const normal = sign === -1 ? f.out : inner;
          const rock = tone(
            i < 2 ? colors.rind : colors.sand,
            variation > 0.59 ? colors.pale : variation < 0.31 ? colors.warm : colors.wash,
            0.23 + variation * 0.57,
          );
          const shrink = 0.038 / f.length;
          const p = (t, h, shift = 0) => f.point(t, g(t, off) + h, off - sign * shift);
          const bend = (0.02 + variation * 0.061) / f.length;
          const sq = [
            p(f0 + shrink + (j % 3 === 0 ? 0 : bend), lo + 0.03 + variation * 0.032),
            p(f1 - shrink - (i % 2 === 0 ? bend : 0), lo + 0.042),
            p(f1 - shrink - (j % 4 === 0 ? bend : 0), hi - 0.034 - variation * 0.042),
            p(f0 + shrink + (i % 3 === 0 ? bend : 0), hi - 0.021 - (1 - variation) * 0.037),
          ];
          face(out, slot, sq, normal, rock);
          if (level === 3) {
            face(
              out,
              'raw',
              [sq[2], sq[3], p(f0, hi, 0.08), p(f1, hi, 0.08)],
              up,
              tone(rock, colors.pale, 0.27),
            );
            face(
              out,
              'weathered',
              [sq[0], sq[3], p(f0, hi, 0.08), p(f0, lo, 0.08)],
              f.along.map((v) => -v),
              rock,
            );
          }
        }
      }
      a = f1 + 0.01 / f.length;
      j += 1;
    }
  }
}

function stone(out, x, z, y, width, depth, height, angle, col, faceted, terrainFollow = false) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const perimeter = faceted
    ? [
        [-0.36, -0.5],
        [0.45, -0.48],
        [0.49, 0.31],
        [0.33, 0.49],
        [-0.27, 0.46],
        [-0.51, 0.22],
      ]
    : [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ];
  const ring = perimeter.map(([u, v], i) => [
    x + c * u * width - s * v * depth,
    y + height * (0.69 + 0.31 * grain(angle + i * 0.31)),
    z + s * u * width + c * v * depth,
  ]);
  const tip = [x, y + height * 0.93, z];
  const base = ([a, , b]) => [a, terrainFollow ? ground(a, b) - 0.14 : y, b];
  if (terrainFollow) for (const p of ring) p[1] += ground(p[0], p[2]) - ground(x, z);
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    face(
      out,
      'weathered',
      [base(a), base(b), b, a],
      [a[0] + b[0] - 2 * x, 0, a[2] + b[2] - 2 * z],
      col,
    );
    face(out, 'raw', [a, b, tip], up, tone(col, colors.chalk, 0.22 + 0.37 * grain(angle + i)));
  }
}

function brokenColumns(out, level) {
  for (const [i, col] of site.columns.entries()) {
    const {
      side,
      center: [x, z],
      gradeY: y,
      rise,
      prominent,
    } = col;
    if (level === 0 && !prominent && i % 5 !== 1 && (side !== 2 || i % 3 !== 0)) continue;
    const n = prominent ? [6, 9, 13, 18][level] : [4, 6, 9, 12][level];
    if (level > 0 || prominent) {
      const w = prominent ? 1.31 : 0.83 + 0.56 * grain(i);
      stone(
        out,
        x,
        z,
        y - 0.22,
        w,
        w * 0.98,
        0.34 + (prominent ? 0.25 : 0),
        side * Math.PI * 0.5,
        colors.dry,
        level >= 2,
      );
    }
    const start = y + (prominent ? 0.17 : -0.19);
    const r = prominent ? 0.412 : 0.27 + 0.128 * grain(i * 0.22);
    const profile = prominent
      ? [
          [-0.21, r + 0.25],
          [0.3, r + 0.17],
          [0.53, r + 0.08],
          [rise * 0.63, r * 0.94],
          [rise, r * 0.81],
        ]
      : [
          [-0.14, r + 0.055],
          [rise, r * (0.86 + 0.11 * grain(i * 0.51))],
        ];
    const point = ([h, radius], angle, last) => {
      const t = h / rise;
      return [
        x + Math.cos(angle) * radius + t * (grain(i) - 0.5) * 0.23,
        start + h - (last ? 0.16 * Math.sin(angle * 2 + i) : 0),
        z + Math.sin(angle) * radius,
      ];
    };
    for (let j = 0; j < n; j += 1) {
      const a = (j * Math.PI * 2) / n;
      const b = ((j + 1) * Math.PI * 2) / n;
      const m = (a + b) * 0.5;
      const tint = tone(
        colors.sand,
        j % 3 === 1 ? colors.rind : colors.pale,
        0.29 + 0.33 * grain(i * 0.44 + j * 0.21),
      );
      for (let row = 1; row < profile.length; row += 1) {
        const last = row === profile.length - 1;
        const lower = profile[row - 1];
        const upper = profile[row];
        face(
          out,
          'ashlar',
          [
            point(lower, a, false),
            point(lower, b, false),
            point(upper, b, last),
            point(upper, a, last),
          ],
          [Math.cos(m), 0, Math.sin(m)],
          tint,
        );
        if (last)
          face(
            out,
            'raw',
            [point(upper, a, true), point(upper, b, true), [x, start + rise, z]],
            up,
            tone(tint, colors.chalk, 0.51),
          );
      }
    }
  }
}

function groupedFragments(out, level) {
  for (const [k, field] of site.fragmentGroups.entries()) {
    const {
      center: [x, z],
      size: [w, d],
      blocks: [cols, rows],
      angle,
    } = field;
    if (level === 0 || level === 1) {
      const count = level === 0 ? 1 : 4;
      for (let i = 0; i < count; i += 1) {
        const tx = x + ((i + 0.5) / count - 0.5) * w;
        stone(
          out,
          tx,
          z,
          ground(tx, z) - 0.12,
          (w / count) * 0.82,
          d * 0.78,
          0.33,
          angle,
          colors.dry,
          false,
          true,
        );
      }
      continue;
    }
    for (let i = 0; i < rows; i += 1) {
      for (let j = 0; j < cols; j += 1) {
        const phase = k * 23.21 + i * 1.19 + j * 2.11;
        if (grain(phase) < 0.17 || (level === 2 && (i + j) % 4 === 2)) continue;
        const u = (j + 0.19 + 0.62 * grain(phase + 1)) / cols - 0.5;
        const v = (i + 0.19 + 0.62 * grain(phase + 2)) / rows - 0.5;
        const dx = Math.cos(angle) * u * w - Math.sin(angle) * v * d;
        const dz = Math.sin(angle) * u * w + Math.cos(angle) * v * d;
        const px = x + dx;
        const pz = z + dz;
        stone(
          out,
          px,
          pz,
          ground(px, pz) - 0.09,
          (w / cols) * (0.48 + 0.55 * grain(phase + 3)),
          (d / rows) * (0.47 + 0.49 * grain(phase + 4)),
          0.22 + 0.42 * grain(phase + 5),
          angle + (grain(phase + 6) - 0.5) * 0.44,
          tone(colors.dry, colors.pale, grain(phase + 7)),
          level === 3,
        );
      }
    }
  }
  if (level < 2) return;
  for (const [i, col] of site.columns.entries()) {
    for (let j = 0; j < (level === 3 ? 3 : 1); j += 1) {
      const t = i * 0.78 + j * 1.71;
      const [x, z] = col.center;
      const pad = 0.67 + 0.64 * grain(t);
      const px = x + Math.cos(t) * pad,
        pz = z + Math.sin(t) * pad;
      const extent = 0.24 + 0.39 * grain(t + 1);
      stone(
        out,
        px,
        pz,
        ground(px, pz) - 0.1,
        extent,
        extent * 0.87,
        0.18 + 0.23 * grain(t + 2),
        t,
        tone(colors.rind, colors.pale, 0.48),
        level === 3,
      );
    }
  }
}

function build(out, level) {
  for (const wall of site.wallRuns) wallPanels(out, wall, level);
  brokenColumns(out, level);
  groupedFragments(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
