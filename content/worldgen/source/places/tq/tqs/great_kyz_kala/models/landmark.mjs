import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  eroded: { slot: 'wall', graph: 'earth_adobe', roughness: 0.99 },
  rammed: { slot: 'wall', graph: 'earth_rammed', roughness: 0.98 },
  repaired: { slot: 'wall', graph: 'brick_stack', roughness: 0.97 },
  edge: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.93 },
  court: { slot: 'trim', graph: 'plaster_lime', roughness: 0.99 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
};

const { axis, front, outline, shape, terrainGrade } = site;
const { halfWidth, halfDepth, courtY, entry, walls } = shape;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xz = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const direction = ([x, z], d) => x * d[0] + z * d[1];
const uv = ([x, , z]) => [direction([x, z], axis), direction([x, z], front)];
const loop = (points) => outwardRing(points.map(xz));
const rectify = (x, y, u, v) =>
  loop([
    [x, y],
    [u, y],
    [u, v],
    [x, v],
  ]);
const adobe = rgb('c0a078'),
  worn = rgb('b59975'),
  fill = rgb('c9ac83');
const pale = rgb('d7c6a9'),
  brick = rgb('bda486'),
  courtTone = rgb('d3c8b1'),
  wood = rgb('877059');
const tint = (c, t) => c.map((x) => Math.max(0, Math.min(1, x + t)));
const mix = (a, b, t) => a + (b - a) * t;
const bound = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
function interp(pts, x) {
  const i = pts.findIndex(([v]) => x <= v);
  if (i === 0) return pts[0][1];
  if (i < 0) return pts.at(-1)[1];
  const [a, b] = pts[i - 1],
    [c, d] = pts[i];
  return mix(b, d, (x - a) / (c - a));
}
const ground = (u, v) => {
  const { minimum, spacing, rows } = terrainGrade;
  const a = bound((u - minimum) / spacing, 0, rows[0].length - 1.0001);
  const b = bound((v - minimum) / spacing, 0, rows.length - 1.0001);
  const x = Math.floor(a),
    z = Math.floor(b);
  return mix(
    mix(rows[z][x], rows[z][x + 1], a - x),
    mix(rows[z + 1][x], rows[z + 1][x + 1], a - x),
    b - z,
  );
};
const rim = outwardRing(outline);
const frames = rim.map((a, i) => {
  const F = wallFace(a, rim[(i + 1) % rim.length]);
  const side =
    direction(F.normal, front) > 0.8
      ? 'north'
      : direction(F.normal, front) < -0.8
        ? 'south'
        : direction(F.normal, axis) > 0.8
          ? 'east'
          : 'west';
  const toAlong = (u) => {
    const [x, z] = xz([u, halfDepth]);
    return direction([x - F.origin[0], z - F.origin[1]], F.along);
  };
  const hole =
    side === 'north'
      ? [toAlong(entry.breach[0]), toAlong(entry.breach[1])].sort((a, b) => a - b)
      : null;
  const spans = hole
    ? [
        [0, hole[0], walls[side][0]],
        [hole[1], F.length, walls[side][1]],
      ]
    : [[0, F.length, walls[side][0]]];
  return { F, side, spans };
});

function stoneBand(o, F, l, r, tier) {
  const parts = tier > 1 ? Math.max(2, Math.ceil((r - l) / 5)) : tier ? 3 : 1;
  const bands = tier > 1 ? 4 : tier ? 3 : 2;
  const rows = Array.from({ length: parts + 1 }, (_, i) => {
    const x = mix(l, r, i / parts);
    const d = 0.055,
      [u, v] = uv(F.P(x, 0, d));
    const y = ground(u, v) - 0.29;
    return Array.from({ length: bands + 1 }, (_, j) => {
      const t = j / bands,
        upper = tier ? 2.64 : 2.62;
      const depth = d - 1.4 * t;
      const y1 = mix(y, upper, Math.sin((t * Math.PI) / 2));
      // Stepped earth and repaired brick toe slope into the higher surviving wall.
      return F.P(x, y1, depth);
    });
  });
  for (let i = 0; i < parts; i++) {
    for (let j = 0; j < bands; j++) {
      const color = tint(j === bands - 1 ? worn : brick, (((j * 7 + i * 3) % 5) - 2) * 0.015);
      quad4(
        o,
        j === bands - 1 ? 'rammed' : 'repaired',
        rows[i][j],
        rows[i + 1][j],
        rows[i + 1][j + 1],
        rows[i][j + 1],
        color,
      );
    }
  }
  const close = (row, x, reverse) => {
    for (let j = 0; j < bands; j++) {
      const a = row[j],
        b = row[j + 1],
        c = F.P(x, b[1], -4.05),
        d = F.P(x, a[1], -4.05);
      quad4(o, 'rammed', ...(reverse ? [d, c, b, a] : [a, b, c, d]), worn);
    }
  };
  close(rows[0], l, false);
  close(rows.at(-1), r, true);
}

function wallSection(o, F, l, r, m, tier) {
  const width = r - l;
  const count = Math.max(2, Math.round(width / (tier === 0 ? 3.34 : 2.31)));
  const detail = tier === 0 ? 2 : tier === 1 ? 3 : tier === 2 ? 5 : 6;
  const rows = Array.from({ length: count * detail + 1 }, (_, j) => {
    const t = j / (count * detail),
      x = mix(l, r, t);
    const angle = (Math.PI * (j % detail)) / detail;
    const lobe = Math.sin(angle);
    const spanIndex = Math.floor(j / detail);
    const stripe = (spanIndex * 17 + m.seed) % 11;
    const edgeFade = Math.min(1, Math.min(x - l, r - x) / 1.52);
    const bulge = 0.88 * lobe * edgeFade;
    const wave = (stripe - 5) * 0.034 + ((j % 7) - 3) * 0.023;
    const height = interp(m.profile, t) + lobe * (tier === 0 ? 0.29 : 0.46) * edgeFade + wave;
    const outer = [F.P(x, 2.59, -1.345), F.P(x, 3.18, -1.33 + bulge * 0.71)];
    if (tier > 1) outer.push(F.P(x, mix(3.4, height, 0.34), -1.49 + bulge));
    outer.push(F.P(x, height, -1.81 + bulge * 0.97));
    const inner = F.P(x, height - 0.12 - (j % 3) * 0.041, -3.45 + 0.15 * lobe);
    return { outer, inner, lower: F.P(x, courtY - 0.19, -3.62 + 0.12 * lobe), lobe, j };
  });
  for (let j = 0; j < rows.length - 1; j++) {
    const a = rows[j],
      b = rows[j + 1];
    for (let k = 0; k < a.outer.length - 1; k++) {
      const [v0, v1, v2, v3] = [a.outer[k], b.outer[k], b.outer[k + 1], a.outer[k + 1]];
      if (v2[1] < v1[1] || v3[1] < v0[1]) continue;
      quad4(
        o,
        k === 0 ? 'rammed' : 'eroded',
        v0,
        v1,
        v2,
        v3,
        tint(adobe, (((j * 31 + k * 3 + m.seed) % 13) - 6) * 0.007),
      );
    }
    quad4(o, 'eroded', b.lower, a.lower, a.inner, b.inner, tint(worn, ((j % 5) - 2) * 0.013));
    quad4(
      o,
      'rammed',
      a.outer.at(-1),
      b.outer.at(-1),
      b.inner,
      a.inner,
      tint(fill, ((j % 5) - 2) * 0.019),
    );
    if (tier > 1 && a.lobe > 0.5 && j % 4 === 0) {
      const mixP = (p, q, t) => p.map((x, i) => mix(x, q[i], t));
      const aa = a.outer.at(-2),
        ab = b.outer.at(-2),
        ba = a.outer.at(-1),
        bb = b.outer.at(-1);
      const at = (p, q, s) =>
        mixP(mixP(aa, ab, p), mixP(ba, bb, p), q).map((x, i) =>
          i === 1 ? x : x + F.normal[i / 2] * s,
        );
      const y = 0.1 + ((j * 1411) % 67) / 100;
      const ar = at(0.26, y, 0.012),
        br = at(0.67, y + 0.022, 0.012),
        cr = at(0.48, y + 0.064, 0.012);
      tri(o, 'rammed', ar, br, cr, tint(worn, -0.072));
    }
  }
  for (const [i, a] of [
    [0, rows[0]],
    [1, rows.at(-1)],
  ]) {
    quad4(
      o,
      'eroded',
      ...(i
        ? [a.outer[0], a.lower, a.inner, a.outer.at(-1)]
        : [a.lower, a.outer[0], a.outer.at(-1), a.inner]),
      worn,
    );
  }
}

function corners(o, tier) {
  const heights = [10.18, 10.44, 10.9, 9.18];
  for (const [j, [u, v]] of [
    [halfWidth, halfDepth],
    [-halfWidth, halfDepth],
    [-halfWidth, -halfDepth],
    [halfWidth, -halfDepth],
  ].entries()) {
    const a = Math.sign(u),
      b = Math.sign(v),
      y = heights[j];
    const g = ground(u, v) - 0.31;
    const outer = loop([
      [u, v - b * 0.72],
      [u - a * 0.89, v],
      [u - a * 3.83, v],
      [u - a * 3.83, v - b * 3.78],
      [u, v - b * 3.78],
    ]);
    const knee = loop([
      [u - a * 0.61, v - b * 1.04],
      [u - a * 1.11, v - b * 0.63],
      [u - a * 3.83, v - b * 0.62],
      [u - a * 3.83, v - b * 3.78],
      [u - a * 0.62, v - b * 3.78],
    ]);
    const upper = knee.map(([x, z], i) => [
      x * 0.973 + axis[0] * a * 0.13 + front[0] * b * 0.16,
      z * 0.973 + axis[1] * a * 0.13 + front[1] * b * 0.16,
      y - ((i * 17) % 4) * 0.21,
    ]);
    for (let i = 0; i < knee.length; i++) {
      const k = (i + 1) % knee.length;
      const [x, z, h] = upper[i],
        [X, Z, H] = upper[k];
      quad4(
        o,
        'repaired',
        [outer[i][0], g, outer[i][1]],
        [outer[k][0], g, outer[k][1]],
        [knee[k][0], 2.66, knee[k][1]],
        [knee[i][0], 2.66, knee[i][1]],
        brick,
      );
      quad4(
        o,
        'eroded',
        [knee[i][0], 2.66, knee[i][1]],
        [knee[k][0], 2.66, knee[k][1]],
        [X, H, Z],
        [x, h, z],
        tint(adobe, (i - 2) * 0.015),
      );
      if (tier > 0)
        tri(o, 'rammed', [x, h, z], [X, H, Z], P(u - a * 2.25, y - 0.72, v - b * 2.35), fill);
    }
  }
}

function approach(o, tier) {
  const { start, finish, width, stairToeY } = entry;
  const a = xz(start),
    b = xz(finish),
    ab = b.map((x, i) => x - a[i]);
  const F = facade(a, ab),
    l = Math.hypot(...ab),
    w = width * 0.5;
  const lo = stairToeY,
    hi = courtY + 0.04;
  if (tier === 0) {
    quad4(o, 'edge', F.P(0, lo, w), F.P(l, hi, w), F.P(l, hi, -w), F.P(0, lo, -w), pale);
    return;
  }
  const steps = tier === 1 ? 12 : 24;
  for (let i = 0; i < steps; i++) {
    const d = (l * i) / steps,
      e = (l * (i + 1)) / steps,
      y = mix(lo, hi, (i + 1) / steps),
      at = uv(F.P(d, 0)),
      y0 = Math.min(y - 0.08, ground(...at) - 0.16);
    fbox(o, 'edge', F, d, e, y0, y, -w, w, tint(pale, ((i % 4) - 2) * 0.012));
  }
  for (const k of [-1, 1]) {
    const d0 = w * k - 0.1,
      d1 = w * k + 0.1;
    quad4(
      o,
      'timber',
      F.P(0, lo + 0.61, d0),
      F.P(l, hi + 0.61, d0),
      F.P(l, hi + 0.74, d0),
      F.P(0, lo + 0.74, d0),
      wood,
    );
    quad4(
      o,
      'timber',
      F.P(l, hi + 0.61, d1),
      F.P(0, lo + 0.61, d1),
      F.P(0, lo + 0.74, d1),
      F.P(l, hi + 0.74, d1),
      wood,
    );
    const interval = tier === 1 ? 6 : 8;
    for (let i = 0; i <= interval; i++) {
      const u = (l * i) / interval,
        y = mix(lo, hi, i / interval);
      fbox(o, 'timber', F, u - 0.036, u + 0.036, y, y + 0.68, d0 + 0.043, d1 - 0.043, wood);
    }
  }
}

function court(o, tier) {
  const inner = rectify(-halfWidth + 3.5, -halfDepth + 3.19, halfWidth - 3.28, halfDepth - 3.25);
  // This is the low protective surface visible in the aerial within the roofless court.
  extrude(o, 'rammed', inner, -1.52, courtY, courtTone, { topSlot: 'court', topColor: courtTone });
  if (tier < 2) return;
  for (let j = 0; j < 11; j++) {
    const v = -19.42 + j * 3.8;
    const u0 = -13.79 + (j % 3) * 0.17,
      u1 = 14.75 - (j % 4) * 0.19,
      y = courtY + 0.035;
    quad4(
      o,
      'court',
      P(u0, y, v - 0.036),
      P(u1, y, v - 0.036),
      P(u1, y, v + 0.036),
      P(u0, y, v + 0.036),
      tint(courtTone, -0.068 - (j % 5) * 0.006),
    );
    for (let i = 0; i < 7; i++) {
      if ((j * 11 + i * 5) % 9 === 0) continue;
      const u = -12.9 + i * 4 + (((j * 7) % 3) - 1) * 0.2;
      const tone = tint(adobe, -0.05 + (((i * 13 + j * 11) % 5) - 2) * 0.017);
      const a = P(u - 0.13, y, v + 0.82),
        b = P(u + 0.19, y, v + 0.82),
        c = P(u + 0.17, y, v + 1.08),
        d = P(u - 0.16, y, v + 1.08),
        m = P(u + 0.021, y + 0.108, v + 0.95);
      tri(o, 'edge', a, b, m, tone);
      tri(o, 'edge', b, c, m, tone);
      tri(o, 'edge', c, d, m, tone);
      tri(o, 'edge', d, a, m, tone);
    }
  }
  // The irregular low exposed ledges along the inside, as seen beside the protected area.
  for (const i of [0, 1, 2, 4, 5, 7, 8, 10]) {
    const v = -18.8 + i * 3.74;
    const u = halfWidth - 5.45 + (i % 3) * 0.45;
    const r = loop([
      [u - 0.44, v + 0.42],
      [u + 0.22, v - 0.37],
      [halfWidth - 3.18, v - 0.32],
      [halfWidth - 3.18, v + 0.67],
      [u - 0.08, v + 1.05],
    ]);
    extrude(
      o,
      'eroded',
      r,
      courtY,
      courtY + 0.64 + (i % 4) * 0.26,
      tint(worn, ((i % 3) - 1) * 0.04),
      { topSlot: 'rammed' },
    );
  }
}

function build(o, tier) {
  const out = withFootprintCaps(o);
  court(out, tier);
  for (const { F, spans } of frames)
    for (const [l, r, m] of spans) {
      stoneBand(out, F, l, r, tier);
      wallSection(out, F, l, r, m, tier);
    }
  corners(out, tier);
  approach(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
