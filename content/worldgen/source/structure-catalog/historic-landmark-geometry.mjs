/** Detailed external forms of the remaining historic compounds. */
import { beam, beamPath } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { bays, frustum, surfaces } from './pacific-landmark-geometry.mjs';

export { surfaces };

const gray = rgb('a69881'),
  ash = rgb('b3a58d'),
  sand = rgb('bd9874'),
  cream = rgb('d4c0a0'),
  dark = rgb('5f5042'),
  slate = rgb('63646b'),
  white = rgb('e0d6c5'),
  mortar = rgb('ab967e'),
  stone = rgb('ad8c6b'),
  tan = rgb('9e7657');
const blend = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const pt = ([x, z], y) => [x, y, z];
const mean = (r) => r.reduce((s, p) => s.map((x, i) => x + p[i] / r.length), [0, 0]);
const scale = (r, s, c = mean(r)) => r.map((p) => blend(c, p, s));

function stations(path, interval) {
  const arclength = [0];
  for (let i = 1; i < path.length; i++)
    arclength.push(
      arclength.at(-1) + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
    );
  const n = Math.max(1, Math.round(arclength.at(-1) / interval));
  const result = [];
  let i = 1;
  for (let j = 0; j <= n; j++) {
    const d = (arclength.at(-1) * j) / n;
    while (i < arclength.length - 1 && arclength[i] < d) i++;
    result.push(
      blend(path[i - 1], path[i], (d - arclength[i - 1]) / (arclength[i] - arclength[i - 1])),
    );
  }
  return result;
}

function wallBlock(out, a, b, y0, y1, depth, tone) {
  const F = wallFace(a, b);
  fbox(out, 'stone', F, 0, F.length, y0, y1, -depth * 0.5, depth * 0.5, tone, { bottom: true });
}

function openBay(out, a, b, y0, y1, depth, width, segments, tone) {
  const F = wallFace(a, b),
    L = F.length;
  const s = (L - width) * 0.5,
    spring = y1 - width * 0.6 - 1.38;
  fbox(out, 'stone', F, 0, s, y0, y1, -depth / 2, depth / 2, tone);
  fbox(out, 'stone', F, L - s, L, y0, y1, -depth / 2, depth / 2, tone);
  for (let i = 0; i < segments; i++) {
    const low = (i * Math.PI) / segments,
      high = ((i + 1) * Math.PI) / segments;
    const u = L * 0.5 - Math.cos(low) * width * 0.5,
      v = L * 0.5 - Math.cos(high) * width * 0.5;
    const Ua = spring + Math.sin(low) * width * 0.6,
      Vb = spring + Math.sin(high) * width * 0.6;
    for (const d of [-depth / 2, depth / 2]) {
      const p = [F.P(u, Ua, d), F.P(v, Vb, d), F.P(v, y1, d), F.P(u, y1, d)];
      if (d < 0) p.reverse();
      quad4(out, 'stone', ...p, tone);
    }
    quad4(
      out,
      'stone',
      F.P(u, Ua, -depth / 2),
      F.P(v, Vb, -depth / 2),
      F.P(v, Vb, depth / 2),
      F.P(u, Ua, depth / 2),
      gray,
    );
    if (segments >= 5)
      beam(
        out,
        'trim',
        F.P(u, Ua + 0.17, depth / 2 + 0.04),
        F.P(v, Vb + 0.17, depth / 2 + 0.04),
        0.33,
        0.32,
        cream,
      );
  }
}

function amphitheatreWall(out, path, stories, level, start = 0, depth = 4.6) {
  const sample = stations(path, [31, 12, 9.5, 6.9][level]);
  for (let i = 1; i < sample.length; i++) {
    const a = sample[i - 1],
      b = sample[i];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const shade = i % 4 === 1 ? sand : cream;
    for (let floor = 0; floor < stories; floor++) {
      const y = start + floor * 10.85;
      openBay(
        out,
        a,
        b,
        y,
        y + 10.82,
        depth,
        Math.min(d * 0.68, level ? 4.7 : 7.7),
        [2, 3, 4, 7][level],
        shade,
      );
      if (level >= 2) wallBlock(out, a, b, y + 10.74, y + 11.17, depth + 0.3, white);
    }
  }
}

export function colosseum(sink, s, level) {
  const out = withFootprintCaps(sink),
    { highWall, lowWall, center } = s;
  amphitheatreWall(out, highWall, level ? 3 : 2, level);
  amphitheatreWall(out, lowWall, 1, level);
  const attic = stations(highWall, [30, 13, 9.5, 6.9][level]);
  for (let i = 1; i < attic.length; i++) {
    const a = attic[i - 1],
      b = attic[i],
      floor = level ? 32.55 : 21.7;
    const roof =
      46.2 - 0.86 * (i % 7 === 0 ? 1 : 0) - 2.2 * (i === 1 || i === attic.length - 1 ? 1 : 0);
    wallBlock(out, a, b, floor, roof, 4.73, i % 4 === 1 ? sand : cream);
    if (level >= 2) {
      const F = wallFace(a, b),
        u = F.length * 0.5;
      opening(out, F, u, floor + 5.2, 1.25, 1.85, { d: 2.39, frameWidth: 0, glass: dark });
    }
  }
  if (level === 0) return;
  const { arenaFrame } = s;
  const sections = [16, 24, 44, 64][level];
  const sides = outwardRing(
    Array.from({ length: sections }, (_, i) => {
      const a = (i * Math.PI * 2) / sections;
      return center.map(
        (value, j) =>
          value +
          arenaFrame.u[j] * arenaFrame.half[0] * Math.cos(a) +
          arenaFrame.v[j] * arenaFrame.half[1] * Math.sin(a),
      );
    }),
  );
  const rise = [0, 3, 7, 11, 17, 24][level === 1 ? 2 : 5];
  for (const [i, r] of (level === 1
    ? [0.53, 0.69, 0.82]
    : [0.51, 0.57, 0.62, 0.68, 0.73, 0.77, 0.82, 0.87]
  ).entries()) {
    const q = scale(sides, r, center),
      inner = scale(q, 0.944, center),
      y = rise * 0.071 * i;
    extrude(out, 'stone', q, y, y + 1.35, i % 2 === 0 ? stone : tan, {
      holes: [inner],
      topColor: ash,
    });
  }
  if (level >= 2) {
    const F = s.arenaFrame;
    for (let i = -6; i <= 6; i++) {
      const a = F.c.map((n, j) => n + F.u[j] * 35 + F.v[j] * i * 3.1);
      const b = F.c.map((n, j) => n - F.u[j] * 30 + F.v[j] * i * 3.1);
      wallBlock(out, a, b, -1.2, 1.85 + (i % 3) * 0.25, 0.79, stone);
    }
  }
}

function battlements(out, ring, y, level) {
  const path = outwardRing(ring);
  for (let i = 0; i < path.length; i++) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (F.length < 0.35) continue;
    const count = Math.max(1, Math.floor(F.length / (level >= 2 ? 2.05 : 3.85)));
    for (let j = 0; j < count; j++) {
      const step = F.length / count;
      fbox(out, 'stone', F, (j + 0.16) * step, (j + 0.66) * step, y, y + 1.34, -0.53, 0.25, cream);
    }
  }
}

export function towerOfLondon(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outerWall, innerWalk, whiteTower, whiteCorners, ranges, turrets } = s;
  const stride = [8, 4, 2, 1][level];
  const wall = outwardRing(outerWall.filter((_, i) => i % stride === 0));
  for (let j = 0; j < wall.length; j++) {
    const a = wall[j],
      b = wall[(j + 1) % wall.length];
    wallBlock(out, a, b, -2.8, 7.7, 1.8, gray);
  }
  if (level >= 2) battlements(out, wall, 7.6, level);
  const inner = outwardRing(level === 0 ? innerWalk.filter((_, i) => i % 2 === 0) : innerWalk);
  for (let j = 0; j < inner.length; j++)
    wallBlock(out, inner[j], inner[(j + 1) % inner.length], -0.5, 10.6, 1.75, gray);
  if (level >= 2) battlements(out, inner, 10.6, level);
  const w = level === 0 ? whiteTower.filter((_, i) => i % 3 === 0) : whiteTower;
  bays(out, w, -0.35, 22.8, level, {
    ink: ash,
    glazed: dark,
    height: 5.9,
    width: 4.65,
    arched: true,
  });
  extrude(out, 'stone', scale(w, 1.013), 22.6, 24.2, cream);
  if (level >= 1) battlements(out, w, 24.15, level);
  for (const [index, rc] of whiteCorners.entries()) {
    const r =
      level === 0 ? rc.filter((_, i) => i % Math.max(1, Math.floor(rc.length / 5)) === 0) : rc;
    extrude(out, 'stone', r, 18.1, 32.0 + (index === 1 ? 2.7 : 0), ash);
    frustum(
      out,
      'roof',
      r,
      [
        [32 + (index === 1 ? 2.7 : 0), 1.07],
        [35.3 + (index === 1 ? 2.7 : 0), 0.38],
      ],
      slate,
    );
  }
  for (const [r0, h] of turrets) {
    const r =
      level === 0 ? r0.filter((_, i) => i % Math.max(1, Math.floor(r0.length / 5)) === 0) : r0;
    extrude(out, 'stone', r, -0.65, h, gray);
    if (level >= 2) battlements(out, r, h, level);
  }
  for (const [r0, h, roofLine] of ranges) {
    const r =
      level === 0 ? r0.filter((_, i) => i % Math.max(1, Math.floor(r0.length / 8)) === 0) : r0;
    bays(out, r, -0.6, h, level, { ink: mortar, glazed: dark, width: 6, height: 6 });
    const [a, b, w] = roofLine;
    gableRoof(out, 'roof', a, b, w, h - 0.05, h + 3.1, slate, { overhang: 0.2, endSlot: 'stone' });
  }
}

export function sagrada(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outline, profiles, towers, lanterns, main } = s;
  const shell = level === 0 ? outline.filter((_, i) => i % 4 === 0) : outline;
  bays(out, shell, -2.3, 25, level >= 2 ? 1 : 0, {
    ink: sand,
    glazed: dark,
    width: 5.4,
    height: 9.2,
    arched: true,
  });
  for (const [k, body] of profiles.entries()) {
    frustum(
      out,
      'stone',
      level === 0 ? body.filter((_, i) => i % 3 === 0) : body,
      [
        [22, 1],
        [k ? 39 : 44, 0.88],
        [k ? 46 : 53, 0.57],
      ],
      k % 2 ? stone : cream,
    );
    if (level >= 1) {
      const ring = outwardRing(body),
        c = mean(ring);
      for (let i = 0; i < ring.length; i++) {
        const x = ring[i],
          q = blend(c, x, 0.63);
        if (i % (level >= 2 ? 2 : 3) === 0)
          beam(out, 'stone', pt(x, 19), pt(q, k ? 45 : 52), 0.86, 1.17, sand);
      }
    }
  }
  const n = [4, 8, 12, 16][level];
  for (const [c, h, r, base] of towers.concat(lanterns)) {
    const shape = [
      [base, r],
      [base + (h - base) * 0.22, r * 0.87],
      [base + (h - base) * 0.62, r * 0.58],
      [h - 9.5, r * 0.41],
      [h - 4.5, r * 0.38],
      [h - 3.4, r * 0.76],
      [h - 1.45, r * 0.58],
      [h, r * 0.14],
    ];
    lathe(
      out,
      'stone',
      c,
      (level ? shape : shape.filter((_, i) => i % 2 === 0 || i === shape.length - 1)).map(
        ([y, r]) => [y, r, r],
      ),
      n,
      sand,
    );
    if (level >= 2)
      for (let k = 0; k < n; k += 2) {
        const a = (k * Math.PI * 2) / n;
        const at = (y, r) => [
          c[0] + (r + 0.055) * Math.cos(a),
          y,
          c[1] + (r + 0.055) * Math.sin(a),
        ];
        beamPath(
          out,
          'stone',
          shape.slice(0, 5).map(([y, v]) => at(y, v)),
          0.23,
          0.32,
          gray,
        );
        if (level >= 2) {
          for (let t = 1; t < 5; t++) {
            const [y, r] = shape[t],
              [prev, b] = shape[t - 1];
            beam(
              out,
              'trim',
              at(prev + (y - prev) * 0.19, b * 0.81 + r * 0.19),
              at(prev + (y - prev) * 0.81, b * 0.19 + r * 0.81),
              0.36,
              0.33,
              dark,
            );
          }
        }
      }
  }
  const [c, r] = main,
    m = [
      [43, r],
      [89, r * 0.89],
      [126, r * 0.62],
      [151, r * 0.45],
      [160.8, r * 0.28],
    ];
  lathe(
    out,
    'stone',
    c,
    m.map(([y, r]) => [y, r, r]),
    n + 4,
    cream,
  );
  if (level >= 1)
    for (let k = 0; k < n + 4; k++) {
      const a = (k * Math.PI * 2) / (n + 4);
      beamPath(
        out,
        'stone',
        m.map(([h, r]) => [c[0] + (r + 0.09) * Math.cos(a), h, c[1] + (r + 0.09) * Math.sin(a)]),
        0.29,
        0.52,
        stone,
      );
    }
  const y = 167.6;
  beam(out, 'stone', pt(c, 160.4), pt(c, 172.5), 2.42, 2.42, white);
  for (const axis of s.axes) {
    const a = c.map((n, k) => n - 4.59 * axis[k]),
      b = c.map((n, k) => n + 4.59 * axis[k]);
    beam(out, 'stone', pt(a, y), pt(b, y), 2.18, 2.06, white);
  }
}
