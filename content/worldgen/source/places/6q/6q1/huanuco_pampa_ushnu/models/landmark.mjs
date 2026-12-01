import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };

export const surfaces = {
  wall: surface('wall', 'stone_limestone_weathered', 0.97),
  blocks: surface('trim', 'stone_limestone_raw', 0.96),
  turf: surface('roof', 'gravel', 0.99),
  tread: surface('foundation', 'stone_limestone_raw', 0.98),
};
const c = palette({
  bed: '645641',
  rock: '7a6c54',
  slate: '666c61',
  ochre: '8d6e48',
  joint: '5e5141',
  chip: '8c7b61',
  grass: '888655',
  straw: '948350',
  peat: '7d7950',
});
const [U, V] = plan.axis;
const P = (u, y, v) => [U[0] * u + V[0] * v, y, U[1] * u + V[1] * v];
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const W = plan.width / 2;
const D = plan.depth / 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const shade = (a, b, k) =>
  ((47 * (a + 7) ** 2 + 79 * (b + 23) ** 2 + 157 * k + 23 * (b + k + 19) ** 2) % 827) / 826;

function cheek(a, b) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[1] - a[1]) / d, (a[0] - b[0]) / d];
}

function fittedGrade(stations, t) {
  const u = clamp(t, 0, 1) * (stations.length - 1);
  const i = Math.min(stations.length - 2, Math.floor(u));
  return mix(stations[i].ground, stations[i + 1].ground, u - i);
}

function edge(a, b, t, y, ny, offset) {
  return P(mix(a[0], b[0], t) + ny[0] * offset, y, mix(a[1], b[1], t) + ny[1] * offset);
}

function imperialFace(out, row, index, level) {
  const { a, b, stations } = row;
  const normal = cheek(a, b);
  const facing = P(normal[0], 0, normal[1]);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const coarse = level === 0 ? 4 : level === 1 ? 10 : Math.ceil(length / 1.9);
  const crest = (t) =>
    plan.copingY + 0.12 * Math.cos(t * 27 + index) + 0.03 * Math.sin(t * 53 + index);
  const slope = (y) => -0.56 * clamp((y + 1.3) / 4.65, 0, 1);
  const point = (t, y, d = 0) => edge(a, b, t, y, normal, slope(y) + d);
  for (let i = 0; i < coarse; i++) {
    const s = i / coarse;
    const t = (i + 1) / coarse;
    const h = crest(s);
    const h1 = crest(t);
    const topA = point(s, h - 0.25);
    const topB = point(t, h1 - 0.25);
    const baseA = point(s, fittedGrade(stations, s) - 0.48);
    const baseB = point(t, fittedGrade(stations, t) - 0.48);
    face(out, 'wall', [baseA, baseB, topB, topA], facing, c.bed);
    const rimA = point(s, h, 0.13);
    const rimB = point(t, h1, 0.13);
    const innerA = point(s, h - 0.055, -0.81);
    const innerB = point(t, h1 - 0.055, -0.81);
    const ridge = blend(c.rock, c.chip, 0.25 + shade(i, index, 8) * 0.38);
    face(out, 'blocks', [topA, topB, rimB, rimA], facing, ridge);
    face(out, 'blocks', [rimA, rimB, innerB, innerA], up, ridge);
    face(
      out,
      'wall',
      [innerA, innerB, point(t, plan.deckY - 0.1, -0.81), point(s, plan.deckY - 0.1, -0.81)],
      facing.map((v) => -v),
      c.joint,
    );
    if (i === 0 || i === coarse - 1) {
      const u = i === 0 ? s : t;
      const h = crest(u);
      const y = fittedGrade(stations, u) - 0.48;
      const tangent = P(b[0] - a[0], 0, b[1] - a[1]).map((v) => (i === 0 ? -v : v));
      face(
        out,
        'wall',
        [point(u, y), point(u, h), point(u, h - 0.055, -0.81), point(u, y, -0.81)],
        tangent,
        c.rock,
      );
    }
  }
  if (level < 2) return;
  const rows = [-1.54, -0.82, -0.07, 0.65, 1.34, 2.02, 2.66, 3.21];
  for (let j = 0; j < rows.length - 1; j++) {
    const count = Math.max(1, Math.ceil(length / (level === 2 ? 1.47 : 1.22)));
    const positions = [0];
    for (let i = 1; i < count; i++) {
      positions.push((i + (j % 2 ? 0.26 : -0.19) + 0.45 * (shade(i, j, index + 8) - 0.5)) / count);
    }
    positions.push(1);
    for (let i = 0; i < positions.length - 1; i++) {
      const s = positions[i] + Math.min(0.009 / length, (positions[i + 1] - positions[i]) * 0.13);
      const t =
        positions[i + 1] - Math.min(0.012 / length, (positions[i + 1] - positions[i]) * 0.1);
      const fl = shade(j, i, index + 23);
      const fr = shade(j + 1, i, index + 19);
      const a0 = Math.max(rows[j] + 0.018 + fl * 0.043, fittedGrade(stations, s) - 0.16);
      const b0 = Math.max(rows[j] + 0.018 + fr * 0.043, fittedGrade(stations, t) - 0.16);
      const a1 = Math.min(rows[j + 1] + fl * 0.036, crest(s) - 0.22);
      const b1 = Math.min(rows[j + 1] + fr * 0.036, crest(t) - 0.22);
      if (a1 - a0 < 0.095 || b1 - b0 < 0.095) continue;
      const tint = blend(c.rock, fl > 0.51 ? c.ochre : c.slate, 0.25 + fr * 0.61);
      const px = Math.min((t - s) * 0.23, 0.11 / length);
      const iy = Math.min(a1 - a0, b1 - b0) * 0.14;
      const amt = 0.032 + fr * 0.082;
      const stone = [
        point(s + px, a0 + iy * 0.47, amt),
        point(t - px * 0.75, b0 + iy * 0.79, amt + 0.014),
        point(t, b0 + iy * 1.3, amt),
        point(t - px * 0.3, b1 - iy * 1.18, amt - 0.01),
        point(t - px * 1.1, b1 - iy * 0.32, amt - 0.008),
        point(s + px * 0.82, a1 - iy * 0.25, amt),
        point(s + px * 0.12, a1 - iy * 1.18, amt + 0.01),
      ];
      face(out, 'blocks', stone, facing, tint);
      if (level === 3) {
        const back = [
          point(s, a0, -0.012),
          point(t, b0, -0.012),
          point(t, b0 + iy * 1.3, -0.008),
          point(t, b1, -0.012),
          point(t - px, b1, -0.008),
          point(s, a1, -0.012),
          point(s, a1 - iy * 1.02, -0.012),
        ];
        for (let k = 0; k < stone.length; k++) {
          const next = (k + 1) % stone.length;
          face(
            out,
            'blocks',
            [back[k], back[next], stone[next], stone[k]],
            facing,
            blend(tint, k <= 2 ? c.joint : c.chip, 0.18 + fr * 0.27),
          );
        }
      }
    }
  }
}

const plinthTop = (y, i, j) => y + 0.52 + 0.14 * shade(i, j, 54);

function lowerPlatform(out, level) {
  const ends = [];
  for (const [j, { a, b, stations }] of plan.lowerPlinth.entries()) {
    const n = cheek(a, b);
    const facing = P(n[0], 0, n[1]);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.ceil(
      length / (level === 0 ? 6 : level === 1 ? 3.3 : level === 2 ? 1.55 : 0.91),
    );
    const end = (t, i) => {
      const y = fittedGrade(stations, t);
      const top = plinthTop(y, i, j);
      return [
        edge(a, b, t, y - 0.21, n, 0.01),
        edge(a, b, t, top, n, -0.025),
        edge(a, b, t, top - 0.11, n, -1.22),
      ];
    };
    ends.push([end(0, 0), end(1, count)]);
    for (let i = 0; i < count; i++) {
      const s = i / count,
        t = (i + 1) / count;
      const y0 = fittedGrade(stations, s),
        y1 = fittedGrade(stations, t);
      const b0 = edge(a, b, s, y0 - 0.21, n, 0.01),
        b1 = edge(a, b, t, y1 - 0.21, n, 0.01);
      const top0 = plinthTop(y0, i, j),
        top1 = plinthTop(y1, i + 1, j);
      const p0 = edge(a, b, s, top0, n, -0.025),
        p1 = edge(a, b, t, top1, n, -0.025);
      const tone = blend(
        c.rock,
        shade(i, j, 12) > 0.5 ? c.slate : c.ochre,
        0.24 + 0.43 * shade(i, j, 13),
      );
      face(out, 'wall', [b0, b1, p1, p0], facing, blend(tone, c.joint, 0.67));
      face(
        out,
        'turf',
        [p0, p1, edge(a, b, t, top1 - 0.11, n, -1.22), edge(a, b, s, top0 - 0.11, n, -1.22)],
        up,
        c.straw,
      );
      if (level === 3) {
        const tMid = (s + t) / 2;
        const lean = 0.14 + 0.21 * shade(i, j, 67);
        const toe = mix(y0, y1, 0.53);
        const rim = mix(top0, top1, 0.61);
        const pts = [
          edge(a, b, s + 0.08 * (t - s), y0 + 0.025, n, 0.07),
          edge(a, b, t - 0.07 * (t - s), y1 + 0.085, n, 0.055),
          edge(a, b, t - lean * (t - s), top1 - 0.091, n, 0.02),
          edge(a, b, tMid, rim + 0.013, n, 0.05),
          edge(a, b, s + 0.12 * (t - s), top0 - 0.16, n, 0.065),
        ];
        const crown = edge(a, b, tMid, mix(toe, rim, 0.52), n, 0.21 + 0.12 * shade(i, j, 68));
        for (let k = 0; k < pts.length; k++) {
          face(
            out,
            'blocks',
            [pts[k], pts[(k + 1) % pts.length], crown],
            facing,
            blend(tone, c.joint, 0.08 + 0.25 * shade(i, k, j + 12)),
          );
        }
      }
    }
  }
  // Join the four exposed exterior corners. The two stair-side plinth ends stay open.
  const [north, east, west, southWest, southEast] = ends;
  for (const [a, b] of [
    [west[1], north[0]],
    [north[1], east[0]],
    [east[1], southEast[0]],
    [southWest[1], west[0]],
  ]) {
    const facing = [b[0][2] - a[0][2], 0, a[0][0] - b[0][0]];
    const stone = blend(c.rock, c.joint, 0.35);
    face(out, 'wall', [a[0], b[0], b[1]], facing, stone);
    face(out, 'wall', [a[0], b[1], a[1]], facing, stone);
    face(out, 'turf', [a[1], b[1], b[2]], up, c.straw);
    face(out, 'turf', [a[1], b[2], a[2]], up, c.straw);
  }
}

function turfPatch(out, x1, x2, z1, z2, y, tint) {
  face(out, 'turf', [P(x1, y, z1), P(x2, y, z1), P(x2, y, z2), P(x1, y, z2)], up, tint);
}

function summit(out, level) {
  const y = plan.deckY;
  const z = -D + 0.73;
  const body = 13.37;
  const lawn = blend(c.grass, c.straw, 0.26);
  turfPatch(out, -W + 0.71, W - 0.71, z, body, y, lawn);
  for (const [a, b] of plan.frontSegments) {
    const lo = Math.max(a, -W + 0.71);
    const hi = Math.min(b, W - 0.71);
    turfPatch(out, lo, hi, body, D - 0.68, y, lawn);
  }
  if (level < 2) return;
  for (const [k, { center, radius, count }] of plan.scatteredSummitStones.entries()) {
    for (let j = 0; j < count; j++) {
      const f = shade(k, j, 19);
      if (level === 2 && j % 3 !== 0) continue;
      const a = shade(k + 2, j, 42) * Math.PI * 2;
      const d = radius * Math.sqrt(shade(k + 3, j, 18)) * 0.92;
      const u = center[0] + Math.cos(a) * d;
      const v = center[1] + Math.sin(a) * d;
      const r = 0.095 + 0.21 * f;
      const tone = blend(c.rock, c.chip, 0.18 + 0.45 * f);
      const centerPt = P(u + 0.019, y + 0.11 + 0.145 * f, v + 0.04);
      const points = [
        [-1, -0.55],
        [0.38, -0.94],
        [0.97, 0.03],
        [0.15, 0.81],
        [-0.83, 0.65],
      ];
      for (let i = 0; i < points.length; i++) {
        const x = points[i],
          b = points[(i + 1) % points.length];
        const p = P(u + x[0] * r, y - 0.021, v + x[1] * r),
          q = P(u + b[0] * r, y + 0.015, v + b[1] * r);
        face(out, 'blocks', [p, q, centerPt], up, tone);
      }
    }
  }
}

function apronHeight(v) {
  const a = plan.approach;
  return mix(a.topY, a.baseY, clamp((v - a.rear) / (a.front - a.rear), 0, 1));
}

function steps(out, level) {
  const { front, rear, left, right } = plan.approach;
  const xs = level < 2 ? 3 : 10;
  const zs = level < 2 ? 4 : 10;
  for (let i = 0; i < xs; i++) {
    for (let j = 0; j < zs; j++) {
      const a = mix(left, right, i / xs),
        b = mix(left, right, (i + 1) / xs);
      const v0 = mix(rear, front, j / zs),
        v1 = mix(rear, front, (j + 1) / zs);
      const y0 = apronHeight(v0),
        y1 = apronHeight(v1);
      const f = shade(i, j, 13);
      face(
        out,
        'turf',
        [P(a, y0, v0), P(b, y0, v0), P(b, y1, v1), P(a, y1, v1)],
        up,
        blend(c.grass, c.straw, 0.24 + 0.35 * f),
      );
    }
  }
  for (const [j, gate] of plan.stairways.entries()) {
    const { x, foot, footHalfWidth, gateHalfWidth, deckEnd, base, rise, treads, ledge } = gate;
    const n = level === 0 ? 4 : level === 1 ? 7 : treads;
    const south = P(0, 0, 1);
    for (let i = 0; i < n; i++) {
      const f = i / n,
        t = (i + 1) / n;
      const v0 = mix(foot, deckEnd, f),
        v1 = mix(foot, deckEnd, t);
      const w0 = mix(footHalfWidth, gateHalfWidth, Math.min(1, f * 1.06));
      const w1 = mix(footHalfWidth, gateHalfWidth, Math.min(1, t * 1.06));
      const lo = base + rise * f,
        hi = base + rise * t;
      const a = x - w0,
        b = x + w0,
        c0 = x + w1,
        d = x - w1;
      const tint = blend(c.rock, c.chip, 0.17 + 0.35 * shade(i, j, 88));
      face(out, 'tread', [P(a, hi, v0), P(b, hi, v0), P(c0, hi, v1), P(d, hi, v1)], up, tint);
      face(
        out,
        'wall',
        [P(a, lo, v0), P(b, lo, v0), P(b, hi, v0), P(a, hi, v0)],
        south,
        blend(c.joint, tint, 0.46),
      );
      for (const side of [-1, 1]) {
        const y0 = Math.min(lo - 0.14, apronHeight(v0) - 0.35);
        const y1 = Math.min(hi - 0.12, apronHeight(v1) - 0.35);
        const u0 = x + side * w0,
          u1 = x + side * w1;
        face(
          out,
          'wall',
          [P(u0, y0, v0), P(u1, y1, v1), P(u1, hi, v1), P(u0, hi, v0)],
          P(side, 0, 0),
          tint,
        );
      }
      if (level === 3) {
        const parts = Math.ceil((w0 * 2) / 0.98);
        for (let k = 1; k < parts; k++) {
          const jx = mix(a, b, k / parts) + (shade(k, i, j) - 0.5) * 0.14;
          const jn = P(jx, hi + 0.007, v0 + 0.035);
          const jf = P(jx + 0.035, hi + 0.007, v1 - 0.018);
          face(
            out,
            'tread',
            [jn, P(jx + 0.017, hi + 0.009, v0 + 0.035), P(jx + 0.053, hi + 0.01, v1 - 0.018), jf],
            up,
            c.joint,
          );
        }
      }
    }
    // The surviving jamb stones flank each opening and meet its inclined stone treads.
    for (const sign of [-1, 1]) {
      const a = x + sign * (gateHalfWidth + 0.16),
        b = x + sign * (gateHalfWidth + 0.59);
      const under = plan.deckY - 0.37;
      const top = plan.copingY + (j === 0 ? 0.11 : 0.04);
      const faceA = P(a, under, D - 0.83),
        faceB = P(b, under, D - 0.83);
      const topA = P(a + sign * 0.065, top, D - 0.89),
        topB = P(b, top - 0.075, D - 0.89);
      face(out, 'blocks', [faceA, faceB, topB, topA], south, blend(c.rock, c.ochre, 0.43));
      face(
        out,
        'blocks',
        [
          topA,
          topB,
          P(b, top - 0.08, D - 0.83 - ledge),
          P(a + sign * 0.06, top - 0.04, D - 0.83 - ledge),
        ],
        up,
        c.chip,
      );
      face(
        out,
        'wall',
        [
          faceA,
          topA,
          P(a + sign * 0.06, top - 0.04, D - 0.83 - ledge),
          P(a, under, D - 0.83 - ledge),
        ],
        P(-sign, 0, 0),
        c.rock,
      );
    }
  }
}

function corners(out, level) {
  const [north, east, west, southWest, , southEast] = plan.walls;
  for (const [index, a, b] of [
    [0, west, north],
    [1, north, east],
    [2, east, southEast],
    [3, southWest, west],
  ]) {
    const [u, v] = a.b;
    const na = cheek(a.a, a.b);
    const nb = cheek(b.a, b.b);
    const top = plan.copingY - 0.06;
    const base = Math.min(a.stations.at(-1).ground, b.stations[0].ground) - 0.52;
    const slope = (y) => -0.56 * clamp((y + 1.3) / 4.65, 0, 1);
    const corner = (normal, y, extra = 0) => {
      const d = Math.min(-0.027, slope(y) + extra);
      return P(u + d * normal[0], y, v + d * normal[1]);
    };
    const outward = P(na[0] + nb[0], 0, na[1] + nb[1]);
    const count = level < 2 ? 2 : 6;
    for (let i = 0; i < count; i++) {
      const lo = mix(base, top, i / count);
      const hi = mix(base, top, (i + 1) / count);
      const df = 0.11 + 0.025 * shade(index, i, 38);
      const tint = blend(c.rock, i % 2 ? c.ochre : c.slate, 0.36 + 0.25 * shade(index, i, 0));
      face(
        out,
        'blocks',
        [corner(na, lo, df), corner(nb, lo, df), corner(nb, hi, df), corner(na, hi, df)],
        outward,
        tint,
      );
    }
    face(
      out,
      'blocks',
      [corner(na, top, 0.12), corner(nb, top, 0.12), corner(na, top, -0.83)],
      up,
      c.rock,
    );
  }
}

function build(out, level) {
  lowerPlatform(out, level);
  for (const [index, faceRecord] of plan.walls.entries())
    imperialFace(out, faceRecord, index, level);
  corners(out, level);
  summit(out, level);
  steps(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
