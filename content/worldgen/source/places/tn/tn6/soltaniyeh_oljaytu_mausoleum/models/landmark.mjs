import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../mausoleum-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  relief: { slot: 'trim', graph: 'brick_longformat', roughness: 0.94 },
  tile: { slot: 'trim', graph: 'tile_glazed', roughness: 0.73 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 1 },
};
const brown = rgb('b78860'),
  tan = rgb('b99469'),
  dark = rgb('594535'),
  lining = rgb('866348');
const sand = rgb('bda589'),
  blue = rgb('358da9'),
  pale = rgb('7b9d99'),
  navy = rgb('385f70');
const ring = outwardRing(plan.ring),
  center = plan.center,
  base = -7.9,
  gallery = 19.65,
  cap = 30.27;
const mix = (a, b, t) => a + (b - a) * t;
const tone = (c, key, amount = 0.1) =>
  c.map((x) => x * (1 + amount * ((Math.imul(181 + key, 0x5bd1e995) >>> 17) / 16383 - 1)));
const at = (p, y) => [p[0], y, p[1]];
const scaled = (r, f) => r.map((p) => p.map((x, i) => mix(center[i], x, f)));
const box = (o, s, F, a, b, y, h, d, e, c) => fbox(o, s, F, a, b, y, h, d, e, c);
const face = (out, s, F, a, b, y, h, d, c) =>
  quad4(out, s, F.P(a, y, d), F.P(b, y, d), F.P(b, h, d), F.P(a, h, d), c);

function solid(out, slot, shape, y, h, color, roofSlot = slot, roofColor = color) {
  const r = outwardRing(shape),
    o = [0, 1].map((i) => r.reduce((s, p) => s + p[i], 0) / r.length);
  extrude(out, slot, r, y, h, color, { top: false });
  for (const [i, p] of r.entries())
    tri(out, roofSlot, at(o, h), at(p, h), at(r[(i + 1) % r.length], h), roofColor);
}

function panel(out, F, y0, y1, openings, stage, key, { tiled = false } = {}) {
  const wall = tone(brown, key);
  let cursor = 0;
  for (const { u, y, w, h, peak, depth } of openings) {
    const half = w / 2,
      a = u - half,
      b = u + half,
      spring = y + h - peak;
    if (a > cursor) face(out, 'brick', F, cursor, a, y0, y1, 0, wall);
    if (y > y0) face(out, 'brick', F, a, b, y0, y, 0, wall);
    const P = F.P;
    const curve = pointedArch(half, peak, [1, 2, 5, 8][stage]).map(([x, z]) => [u + x, z + spring]);
    const d = stage === 0 ? 0.012 : -depth;
    const recess = depth < 0.92 ? tone(lining, key + 21, 0.16) : tone(dark, key + 21, 0.15);
    face(out, 'brick', F, a, b, y, spring, d, recess);
    for (let j = 1; j + 1 < curve.length; j++) {
      tri(out, 'brick', P(...curve[0], d), P(...curve[j + 1], d), P(...curve[j], d), recess);
    }
    for (let j = 1; j < curve.length; j++) {
      const p = curve[j - 1],
        q = curve[j];
      quad4(out, 'brick', P(...p), P(...q), P(q[0], y1), P(p[0], y1), wall);
      if (stage > 0) {
        quad4(out, 'relief', P(...q), P(...p), P(...p, d), P(...q, d), tone(lining, key + j * 241));
        const span = tiled ? 0.24 : 0.19;
        const trim = ([x, y]) => [
          u + ((x - u) * (half + span)) / half,
          spring + ((y - spring) * (peak + span)) / peak,
        ];
        quad4(
          out,
          tiled ? 'tile' : 'relief',
          P(...p, 0.035),
          P(...q, 0.035),
          P(...trim(q), 0.061),
          P(...trim(p), 0.061),
          tone(tiled ? blue : tan, key + j * 37, 0.21),
        );
      }
      if (tiled && stage > 1) {
        const ext = ([x, y]) => [
          u + ((x - u) * (half + 0.23)) / half,
          spring + ((y - spring) * (peak + 0.26)) / peak,
        ];
        const A = ext(p),
          B = ext(q),
          end = spring + peak + 0.58;
        quad4(
          out,
          'tile',
          P(...A, 0.017),
          P(...B, 0.017),
          P(B[0], end, 0.017),
          P(A[0], end, 0.017),
          tone(blue, key + j * 35, 0.11),
        );
      }
    }
    if (stage > 0) {
      quad4(out, 'relief', P(a, y), P(a, y, d), P(a, spring, d), P(a, spring), lining);
      quad4(out, 'relief', P(b, y, d), P(b, y), P(b, spring), P(b, spring, d), lining);
      quad4(out, 'stone', P(a, y, d), P(b, y, d), P(b, y), P(a, y), sand);
      for (const k of [a, b])
        face(
          out,
          tiled ? 'tile' : 'relief',
          F,
          k - 0.15,
          k + 0.15,
          y + 0.04,
          spring,
          0.036,
          tiled ? navy : tan,
        );
    }
    cursor = b;
  }
  if (cursor < F.length) face(out, 'brick', F, cursor, F.length, y0, y1, 0, wall);
}

function tileDiamond(out, F, x, y, r, d, c) {
  quad4(out, 'tile', F.P(x - r, y, d), F.P(x, y - r, d), F.P(x + r, y, d), F.P(x, y + r, d), c);
}

function cornice(out, F, stage, key) {
  face(out, 'tile', F, 0, F.length, cap - 1.14, cap - 0.23, 0.036, tone(navy, key));
  if (stage === 0) return;
  for (const [i, [y, h, d]] of [
    [cap - 1.47, cap - 1.23, 0.15],
    [cap - 0.26, cap, 0.19],
    [cap, cap + 0.18, 0.35],
  ].entries()) {
    box(out, 'relief', F, 0, F.length, y, h, 0.015, d, tone(tan, key + i * 498));
  }
  if (stage < 2) return;
  const count = stage === 2 ? 9 : 16;
  for (let i = 0; i < count; i++) {
    const x = (F.length * (i + 0.45)) / count;
    box(
      out,
      'relief',
      F,
      x - 0.075,
      x + 0.075,
      cap - 1.13,
      cap - 0.27,
      0.034,
      0.13,
      tone(i % 4 === 0 ? brown : tan, key + i),
    );
    if (stage === 3 && i % 4 !== 1)
      tileDiamond(out, F, x + 0.19, cap - 0.77, 0.16, 0.052, tone(pale, key + i * 23));
  }
}

function wallBody(out, stage) {
  solid(out, 'brick', plan.native.base, base, 3.64, tone(brown, 201), 'stone', sand);
  const roof = scaled(ring, 1.01);
  solid(out, 'relief', roof, cap - 0.03, cap + 0.22, tan, 'stone', sand);
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    const m = F.length;
    const lower = [
      {
        u: 0.5 * m,
        y: i === 2 ? 2.45 : 4.1,
        w: (i % 3 === 1 ? 0.38 : 0.42) * m,
        h: i === 2 ? 13.8 : 12.4,
        peak: 3.44,
        depth: 0.81,
      },
    ];
    if (stage > 1)
      for (const sign of [-1, 1])
        lower.push({
          u: (0.5 + sign * 0.33) * m,
          y: 5.12,
          w: 0.14 * m,
          h: 9.85,
          peak: 1.72,
          depth: 0.42,
        });
    lower.sort((x, y) => x.u - y.u);
    panel(out, F, base, gallery, lower, stage, i * 467 + 2);
    const gallerySlots = [
      { u: 0.5 * m, y: gallery + 0.83, w: 0.365 * m, h: 8.05, peak: 2.63, depth: 2.46 },
      ...[-1, 1].map((s) => ({
        u: (0.5 + s * 0.298) * m,
        y: gallery + 0.82,
        w: 0.173 * m,
        h: 7.72,
        peak: 1.76,
        depth: 2.27,
      })),
    ];
    gallerySlots.sort((x, y) => x.u - y.u);
    panel(out, F, gallery, cap - 0.31, gallerySlots, stage, i * 731 + 39, {
      tiled: i !== 5 || stage === 0,
    });
    cornice(out, F, stage, i * 659 + 1);
    if (stage > 1) {
      box(out, 'relief', F, 0, m, gallery - 0.28, gallery + 0.14, 0.008, 0.13, tan);
      for (let k = 0; k < 10; k++) {
        const u = ((k + 0.55) / 10) * m;
        if (k === 2 || k === 8) tileDiamond(out, F, u, gallery - 0.61, 0.116, 0.027, navy);
      }
      if (stage === 3) {
        for (let j = 0; j < 10; j++) {
          const y = mix(3.97, gallery - 0.86, j / 10),
            w = j % 3 === 0 ? 0.127 : 0.11;
          for (const u of [0.043 * m, 0.946 * m])
            face(out, 'relief', F, u - w, u + w, y, y + 0.055, 0.029, tone(dark, i * 237 + j * 87));
        }
      }
    }
  }
}

function wings(out, stage) {
  for (const [i, name] of ['north', 'south'].entries()) {
    const r = outwardRing(plan.native[name]),
      low = Math.min(...plan.terrainValues[name]) - 0.34,
      high = i === 0 ? 10.62 : 15.67;
    if (stage === 0) {
      solid(out, 'brick', r, low, high, tone(brown, i * 764), 'stone', sand);
      continue;
    }
    solid(out, 'stone', r, high - 0.035, high + 0.16, sand);
    for (const [j, a] of r.entries()) {
      const F = wallFace(a, r[(j + 1) % r.length]),
        w = F.length;
      if (w < 5) {
        face(out, 'brick', F, 0, w, low, high, 0, brown);
        continue;
      }
      const y = i === 0 ? -5.56 : 3.96,
        depth = i === 0 ? 1.44 : 0.73;
      const cuts = [
        { u: 0.5 * w, y, w: Math.min(4.3, w * 0.28), peak: 1.53, h: i === 0 ? 6.85 : 7.58, depth },
      ];
      if (stage > 1 && w > 13)
        for (const s of [-1, 1])
          cuts.push({
            u: (0.5 + s * 0.26) * w,
            y: y + 2.0,
            w: 0.98,
            peak: 0.55,
            h: 3.73,
            depth: 0.42,
          });
      cuts.sort((x, y) => x.u - y.u);
      panel(out, F, low, high, cuts, stage, i * 870 + j * 234);
      face(out, 'relief', F, 0, w, high - 0.45, high - 0.12, 0.054, tan);
      if (stage > 1)
        box(
          out,
          'relief',
          F,
          0.1,
          w - 0.1,
          high + 0.035,
          high + 0.31,
          -0.14,
          0.045,
          tone(brown, i * 845 + j),
        );
      if (stage === 3 && w > 12) {
        const count = 10;
        for (let q = 0; q < count; q++) {
          const x = (w * (q + 0.57)) / count;
          face(
            out,
            'relief',
            F,
            x - 0.051,
            x + 0.055,
            high - 1.14,
            high - 0.93,
            0.034,
            tone(dark, q * 58 + j),
          );
        }
      }
    }
  }
}

const domeRings = [
  [30.24, 13.45],
  [32.02, 13.52],
  [33.52, 13.36],
  [35.12, 13.12],
  [36.94, 12.62],
  [38.78, 11.92],
  [40.58, 10.9],
  [42.29, 9.62],
  [43.91, 8.16],
  [45.45, 6.69],
  [46.76, 5.14],
  [47.8, 3.6],
  [48.77, 1.8],
  [49.2, 0.55],
  [49.25, 0],
];

function dome(out, stage) {
  const n = [16, 24, 40, 64][stage],
    groups = [
      [0, 2, 5, 8, 11, 14],
      [0, 1, 2, 4, 5, 7, 9, 11, 13, 14],
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
    ][stage];
  for (let j = 1; j < groups.length; j++) {
    const a = groups[j - 1],
      b = groups[j];
    const A = domeRings[a],
      B = domeRings[b];
    const p = (k, [y, r]) => [center[0] + Math.cos(k) * r, y, center[1] + Math.sin(k) * r];
    for (let i = 0; i < n; i++) {
      const h = (i * 2 * Math.PI) / n,
        w = ((i + 1) * 2 * Math.PI) / n;
      const c = tone(
        a === 0 ? pale : a === 1 ? navy : blue,
        i * 37 + j * 61,
        stage === 3 ? 0.155 : 0.055,
      );
      if (B[1] === 0) tri(out, 'tile', p(h, A), p(h, B), p(w, A), c);
      else quad4(out, 'tile', p(h, A), p(h, B), p(w, B), p(w, A), c);
    }
  }
  if (stage === 0) return;
  lathe(
    out,
    'relief',
    center,
    [
      [cap - 0.01, 13.53, 13.53],
      [cap + 0.47, 13.56, 13.56],
    ],
    n,
    tone(tan, 222),
    { capTop: false },
  );
  const k = stage === 1 ? 20 : 32;
  for (let i = 0; i < k; i++) {
    const a = (i * 2 * Math.PI) / k,
      b = ((i + 0.5) * 2 * Math.PI) / k,
      c = ((i + 1) * 2 * Math.PI) / k;
    const color = i % 7 === 3 ? sand : navy;
    const p = (t, y, r) => [center[0] + Math.cos(t) * r, y, center[1] + Math.sin(t) * r];
    tri(out, 'tile', p(a, 32.05, 13.551), p(b, 33.65, 13.428), p(c, 32.05, 13.551), color);
    if (stage > 1)
      tri(
        out,
        'tile',
        p(mix(a, b, 0.26), 32.1, 13.556),
        p(b, 33.23, 13.492),
        p(mix(b, c, 0.74), 32.1, 13.556),
        pale,
      );
  }
}

function minarets(out, stage) {
  const crowns = [42.8, 38.74, 40.26, 36.45, 41.2, 43.31, 37.96, 42.88];
  for (const [i, c] of scaled(ring, 0.913).entries()) {
    const h = crowns[i],
      r = i % 4 === 3 ? 1.31 : 1.11,
      n = [5, 8, 12, 16][stage];
    const p =
      stage === 0
        ? [
            [cap, r],
            [h, r * 0.89],
          ]
        : [
            [cap, r * 1.14],
            [cap + 0.48, r * 1.13],
            [cap + 1.02, r],
            [h - 0.24, r * 0.88],
            [h, r * 0.91],
          ];
    lathe(
      out,
      'brick',
      c,
      p.map(([y, r]) => [y, r, r]),
      n,
      tone(brown, 580 + i * 92),
    );
    if (stage > 0) {
      for (const [k, y] of [
        cap + 0.29,
        cap + 1.02,
        ...(i % 3 === 1 ? [h - 0.67, h - 0.31] : [h - 0.29]),
      ].entries())
        lathe(
          out,
          k === 0 && i % 3 === 1 ? 'tile' : 'relief',
          c,
          [
            [y, r * 1.045, r * 1.045],
            [y + 0.1, r * 1.047, r * 1.047],
          ],
          n,
          tone(k === 0 && i % 3 === 1 ? navy : tan, i * 212 + k),
          { capTop: false },
        );
    }
    if (stage === 3 && i % 4 !== 1) {
      const base = cap + 1.3,
        y = h - 0.46;
      for (const k of [0, 1, 2, 3]) {
        const a = ((k + 0.18) * Math.PI) / 2,
          b = ((k + 0.23) * Math.PI) / 2;
        const p = (t, v, R) => [c[0] + Math.cos(t) * R, v, c[1] + Math.sin(t) * R];
        quad4(
          out,
          'relief',
          p(b, base, r * 1.015),
          p(a, base, r * 1.015),
          p(a, y, r * 0.937),
          p(b, y, r * 0.937),
          tone(lining, i * 598 + k),
        );
      }
    }
  }
}

function build(out, stage) {
  wallBody(out, stage);
  wings(out, stage);
  dome(out, stage);
  minarets(out, stage);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -5, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -5 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -5 });
export const buildMaster = buildCloseup;
