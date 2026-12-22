import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  lava: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
  concrete: { slot: 'trim', graph: 'concrete_plain', roughness: 0.92 },
  track: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.96 },
  stripes: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Athletic lines', roughness: 0.93 },
  field: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'Mown sports turf',
    roughness: 0.99,
  },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Press box glass and tunnel shade',
    roughness: 0.82,
  },
  masonry: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
};
const [
  stone,
  stoneLight,
  grey,
  step,
  rowTint,
  white,
  rubber,
  gravel,
  grass,
  grassLight,
  blue,
  black,
  cream,
  orange,
] = [
  '575b58',
  '787873',
  'b9b9b0',
  'a6a7a0',
  'babdb6',
  'eee8d0',
  '9f493a',
  '8d8271',
  '628646',
  '6c934e',
  '29435c',
  '393c3a',
  'b29b79',
  'ae835f',
].map(rgb);
const { east, south } = site.axes;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const N = site.sectors.length,
  tau = 2 * Math.PI;
const cyclic = (i) => site.sectors[((i % N) + N) % N];
const yPitch = 0.039;
const innerTrackRadius = 37.16,
  outerTrackRadius = 46.91,
  straight = 42.49;
const same = (a, b, t) => a + (b - a) * t;
const edge = (x, z, y) => P(x, y, z);
const box = (o, slot, x, y, z, w, h, d, c) => {
  const p = [
    P(x - w / 2, y, z - d / 2),
    P(x - w / 2, y, z + d / 2),
    P(x + w / 2, y, z + d / 2),
    P(x + w / 2, y, z - d / 2),
  ];
  const q = p.map((a) => [a[0], a[1] + h, a[2]]);
  quad4(o, slot, p[0], p[1], q[1], q[0], c);
  quad4(o, slot, p[1], p[2], q[2], q[1], c);
  quad4(o, slot, p[2], p[3], q[3], q[2], c);
  quad4(o, slot, p[3], p[0], q[0], q[3], c);
  quad4(o, slot, q[0], q[1], q[2], q[3], c);
};
const plug = (o, slot, [x, z], profile, n, c) => {
  const [u, , v] = P(x, 0, z);
  lathe(
    o,
    slot,
    [u, v],
    profile.map(([y, r]) => [y, r, r]),
    n,
    c,
    {},
  );
};
const line = (o, slot, a, b, w, d, c) => beam(o, slot, P(...a), P(...b), w, d, c);
const rings = (m) =>
  Array.from({ length: m }, (_, i) => {
    const a = (i * tau) / m,
      index = (i * N) / m,
      j = Math.floor(index),
      t = index - j;
    const p = cyclic(j),
      q = cyclic(j + 1),
      c = Math.cos(a),
      s = Math.sin(a),
      w = Math.max(0, -c);
    const inner = same(p.inner, q.inner, t),
      outer = same(p.outer, q.outer, t);
    const rise = Math.pow(w, 1.72);
    return {
      a,
      c,
      s,
      inner,
      outer,
      promenade: inner + (outer - inner) * 0.534,
      crown: inner + (outer - inner) * 0.827,
      height: 16.1 + 12.7 * rise,
      concourse: 8.81 + 4.86 * rise,
      grade: same(p.grade, q.grade, t),
    };
  });
const pt = (p, r, y) => edge(p.c * r, p.s * r, y);
const band = (o, slot, a, b, ia, ib, oa, ob, ya, yb, za, zb, color) =>
  quad4(o, slot, pt(a, ia, ya), pt(b, ib, yb), pt(b, ob, zb), pt(a, oa, za), color);
const around = (rows, f) =>
  rows.forEach((a, i) => {
    f(a, rows[(i + 1) % rows.length], i);
  });

function bowlShell(o, rows, level) {
  around(rows, (a, b, i) => {
    const tint = i % 7 === 0 ? stoneLight : stone;
    const padA = a.outer * 0.968,
      padB = b.outer * 0.968;
    band(
      o,
      'lava',
      a,
      b,
      padA,
      padB,
      a.outer,
      b.outer,
      a.grade + 0.32,
      b.grade + 0.32,
      a.grade + 0.035,
      b.grade + 0.035,
      stoneLight,
    );
    band(
      o,
      'lava',
      a,
      b,
      a.crown,
      b.crown,
      padA,
      padB,
      a.height - 0.17,
      b.height - 0.17,
      a.grade + 0.32,
      b.grade + 0.32,
      tint,
    );
    band(
      o,
      'concrete',
      a,
      b,
      a.crown - 1.0,
      b.crown - 1.0,
      a.crown + 0.49,
      b.crown + 0.49,
      a.height,
      b.height,
      a.height,
      b.height,
      grey,
    );
    if (level >= 1) {
      band(
        o,
        'concrete',
        a,
        b,
        a.crown + 0.25,
        b.crown + 0.25,
        a.crown + 0.49,
        b.crown + 0.49,
        a.height + 0.82,
        b.height + 0.82,
        a.height - 0.18,
        b.height - 0.18,
        rowTint,
      );
      band(
        o,
        'lava',
        a,
        b,
        a.outer,
        b.outer,
        a.outer,
        b.outer,
        a.grade + 0.035,
        b.grade + 0.035,
        -0.78,
        -0.78,
        stone,
      );
    }
  });
}
function seating(o, rows, level) {
  const lower = [3, 7, 16, 28][level],
    upper = [2, 4, 9, 17][level];
  around(rows, (a, b, i) => {
    for (let j = 0; j < lower; j++) {
      const p = j / lower,
        q = (j + 1) / lower;
      const ia = same(a.inner, a.promenade, p),
        ib = same(b.inner, b.promenade, p);
      const oa = same(a.inner, a.promenade, q),
        ob = same(b.inner, b.promenade, q);
      const ay = same(0.51, a.concourse - 0.34, p),
        by = same(0.51, b.concourse - 0.34, p);
      const az = same(0.51, a.concourse - 0.34, q),
        bz = same(0.51, b.concourse - 0.34, q);
      const stair = level >= 2 && i % Math.round(rows.length / 12) === 0;
      const shade = stair ? grey : j % 5 === 0 ? rowTint : grey;
      band(o, 'concrete', a, b, ia, ib, oa, ob, ay, by, ay, by, shade);
      band(o, 'concrete', a, b, oa, ob, oa, ob, ay, by, az, bz, step);
    }
    const PA = a.promenade + 1.7,
      PB = b.promenade + 1.7;
    if (level > 0)
      band(
        o,
        'concrete',
        a,
        b,
        a.promenade,
        b.promenade,
        PA,
        PB,
        a.concourse - 0.34,
        b.concourse - 0.34,
        a.concourse - 0.34,
        b.concourse - 0.34,
        blue,
      );
    const aisles = [0.55, 2.56, 3.71, 5.7];
    const tunnel = level >= 2 && aisles.some((t) => a.a <= t && b.a > t);
    const tunnelRows = level === 2 ? 2 : 4;
    for (let j = 0; j < upper; j++) {
      const p = j / upper,
        q = (j + 1) / upper,
        F = level === 0 ? 0 : 1.7;
      const ia = same(a.promenade + F, a.crown - 1.0, p),
        ib = same(b.promenade + F, b.crown - 1.0, p);
      const oa = same(a.promenade + F, a.crown - 1.0, q),
        ob = same(b.promenade + F, b.crown - 1.0, q);
      const ay = same(a.concourse - 0.34, a.height, p),
        by = same(b.concourse - 0.34, b.height, p);
      const az = same(a.concourse - 0.34, a.height, q),
        bz = same(b.concourse - 0.34, b.height, q);
      if (tunnel && j < tunnelRows) {
        const ya = a.concourse - 0.34,
          yb = b.concourse - 0.34,
          y = ya + 1.57,
          z = yb + 1.57;
        band(o, 'glass', a, b, ia, ib, oa, ob, ya, yb, ya, yb, black);
        if (j === tunnelRows - 1) band(o, 'glass', a, b, oa, ob, oa, ob, ya, yb, az, bz, black);
        quad4(o, 'concrete', pt(a, ia, y), pt(a, oa, y), pt(a, oa, ya), pt(a, ia, ya), step);
        quad4(o, 'concrete', pt(b, ib, yb), pt(b, ob, yb), pt(b, ob, z), pt(b, ib, z), step);
        if (j === 0) band(o, 'concrete', a, b, ia, ib, ia, ib, y, z, y + 0.35, z + 0.35, step);
        continue;
      }
      band(o, 'concrete', a, b, ia, ib, oa, ob, ay, by, ay, by, j % 4 === 0 ? rowTint : grey);
      band(o, 'concrete', a, b, oa, ob, oa, ob, ay, by, az, bz, step);
    }
  });
}
function oval(r, n) {
  const negative = Array.from({ length: n + 1 }, (_, i) => {
    const t = (i * Math.PI) / n;
    return [r * Math.cos(t), -straight - r * Math.sin(t)];
  });
  const positive = Array.from({ length: n + 1 }, (_, i) => {
    const t = (i * Math.PI) / n;
    return [-r * Math.cos(t), straight + r * Math.sin(t)];
  });
  return negative.concat(positive);
}
function ovalBand(o, slot, s, t, y, c) {
  for (let i = 0; i < s.length; i++) {
    const j = (i + 1) % s.length;
    const [a, b] = [s[i], s[j]],
      [d, e] = [t[i], t[j]];
    quad4(o, slot, P(...[a[0], y, a[1]]), P(b[0], y, b[1]), P(e[0], y, e[1]), P(d[0], y, d[1]), c);
  }
}
const turfStripe = (o, x0, x1, z0, z1, y, c, slot = 'field') =>
  quad4(o, slot, P(x0, y, z0), P(x0, y, z1), P(x1, y, z1), P(x1, y, z0), c);
function athleticField(o, rows, level) {
  const widths = site.pitchLocal.map((x) => x[0]);
  const length = site.pitchLocal.map((x) => x[1]);
  const x = Math.max(...widths),
    z = Math.max(...length),
    segments = [10, 18, 29, 42][level];
  const count = [4, 8, 14, 18][level];
  const inside = oval(innerTrackRadius, segments),
    outside = oval(outerTrackRadius, segments);
  around(rows, (a, b) =>
    tri(o, 'concrete', P(0, 0.509, 0), pt(b, b.inner, 0.509), pt(a, a.inner, 0.509), gravel),
  );
  const trackTop = 0.555;
  fan(
    o,
    'field',
    inside.map(([x, z]) => P(x, trackTop + 0.019, z)),
    grass,
  );
  ovalBand(o, 'track', outside, inside, trackTop, rubber);
  for (let i = 0; i < count; i++) {
    const a = same(-z, z, i / count),
      b = same(-z, z, (i + 1) / count);
    turfStripe(o, -x, x, a, b, trackTop + yPitch + 0.016, i % 2 === 0 ? grassLight : grass);
  }
  const y = trackTop + yPitch + 0.074,
    w = level === 0 ? 0.22 : 0.108;
  for (const [a, b] of [
    [-z, -z + w],
    [z - w, z],
    [-w / 2, w / 2],
  ])
    turfStripe(o, -x, x, a, b, y, white, 'stripes');
  for (const [a, b] of [
    [-x, -x + w],
    [x - w, x],
  ])
    turfStripe(o, a, b, -z, z, y, white, 'stripes');
  const circle = (x, z, r, m) =>
    Array.from({ length: m }, (_, i) => {
      const a = (i * tau) / m;
      return [x + r * Math.cos(a), z - r * Math.sin(a)];
    });
  const m = [9, 18, 24, 36][level];
  ovalBand(o, 'stripes', circle(0, 0, 9.15 + w / 2, m), circle(0, 0, 9.15 - w / 2, m), y, white);
  if (level >= 1) {
    for (const s of [-1, 1]) {
      const boxMark = (depth, a) => {
        const u = s * (z - depth);
        turfStripe(o, -a, a, u - w / 2, u + w / 2, y, white, 'stripes');
        for (const x of [-a, a])
          turfStripe(
            o,
            x - w / 2,
            x + w / 2,
            Math.min(u, s * z),
            Math.max(u, s * z),
            y,
            white,
            'stripes',
          );
      };
      boxMark(16.5, 20.16);
      boxMark(5.5, 9.16);
    }
  }
  if (level >= 1) {
    const bands = level === 1 ? 4 : 8;
    for (let i = 0; i <= bands; i++) {
      const r = same(innerTrackRadius + 0.075, outerTrackRadius - 0.123, i / bands);
      ovalBand(
        o,
        'stripes',
        oval(r + 0.038, segments),
        oval(r - 0.038, segments),
        trackTop + 0.064,
        white,
      );
    }
  }
  if (level >= 2) {
    for (const sign of [-1, 1]) {
      const k = sign * (z - 0.15);
      for (const x of [-3.65, 3.65])
        line(o, 'stripes', [x, trackTop + 0.12, k], [x, trackTop + 2.5, k], 0.105, 0.105, white);
      line(
        o,
        'stripes',
        [-3.65, trackTop + 2.5, k],
        [3.65, trackTop + 2.5, k],
        0.104,
        0.111,
        white,
      );
    }
  }
}

function pressAndBeacons(o, level) {
  const boxY = 27.9;
  box(o, 'concrete', -119, boxY, -0.93, 8.19, 3.15, 54.8, grey);
  if (level >= 1) {
    box(o, 'concrete', -118.83, boxY + 3.11, -0.93, 9.65, 0.53, 57.3, grey);
    box(o, 'glass', -114.76, boxY + 0.68, -0.93, 0.49, 1.95, 50.9, blue);
    for (let i = 0; i < 13; i++) {
      const z = -25.5 + i * 4.06;
      box(o, 'concrete', -114.38, boxY + 0.54, z, 0.186, 2.21, 0.164, grey);
    }
  }
  const lights = [
    [-110, -66, 24],
    [-117, 63, 25],
    [99, -79, 17],
    [101, 79, 17],
  ];
  for (const [x, z, y] of lights) {
    if (level === 0) {
      line(o, 'metal', [x, y, z], [x, y + 24.0, z], 0.43, 0.47, grey);
      continue;
    }
    const inward = x < 0 ? 1 : -1;
    const topX = x + inward * 3.1,
      topY = y + 26.3;
    line(o, 'metal', [x, y - 1, z], [x, topY - 6.7, z], 0.81, 0.8, step);
    line(o, 'metal', [x, topY - 6.7, z], [topX, topY, z], 0.76, 0.81, grey);
    box(o, 'metal', topX, topY - 1.46, z, 1.08, 3.0, 8.2, black);
    if (level >= 2)
      for (let j = 0; j < 2; j++)
        for (let k = 0; k < 7; k++) {
          box(
            o,
            'concrete',
            topX + inward * 0.65,
            topY - 1.07 + j * 1.1,
            z - 3.4 + k * 1.13,
            0.38,
            0.72,
            0.82,
            cream,
          );
        }
  }
  if (level >= 2) {
    const z = 118.3,
      y = 15.21;
    for (const x of [-7.7, 7.7]) box(o, 'metal', x, y, z, 0.66, 5.39, 0.66, blue);
    box(o, 'glass', 0, y + 4.38, z, 18.6, 5.18, 1.0, black);
  }
}
function eastWall(o, level) {
  const p = site.sectors[0],
    x = p.inner + (p.outer - p.inner) * 0.829;
  box(o, 'concrete', x, 15.18, -0.55, 10.86, 1.45, 10.12, step);
  plug(
    o,
    'metal',
    [x, -0.55],
    [
      [16.64, 0.71],
      [16.81, 0.93],
      [17.75, 0.91],
      [18.16, 1.52],
      [18.78, 3.08],
      [19.14, 3.43],
    ],
    level >= 1 ? 16 : 7,
    black,
  );
  if (level < 2) return;
  const group = [
    [-23.2, 5.32, 3.7],
    [-13.8, 6.2, 5.0],
    [-6.9, 5.38, 4.26],
    [0, 6.1, 5.6],
    [7.17, 5.73, 4.85],
    [14.32, 6.35, 4.42],
    [22.13, 5.6, 3.8],
  ];
  for (const [i, [z, w, h]] of group.entries()) {
    const N = 6;
    const points = Array.from({ length: N }, (_, k) => {
      const a = (k * tau) / N,
        zz = z + w * Math.cos(a),
        y = 11.3 + h * 0.29 * Math.sin(a);
      const t = Math.atan2(zz, 119),
        f = (t / tau) * 144,
        A = Math.floor(f),
        p = cyclic(A),
        q = cyclic(A + 1),
        v = f - A;
      const outer = same(p.outer, q.outer, v),
        inner = same(p.inner, q.inner, v);
      const rim = (inner + (outer - inner) * 0.827) * Math.cos(t),
        base = outer * 0.968 * Math.cos(t),
        g = same(p.grade, q.grade, v) + 0.32;
      return P(same(base, rim, (y - g) / (16.1 - g)) + 0.45, y, zz);
    });
    fan(o, 'masonry', points.toReversed(), i % 3 === 1 ? orange : cream);
  }
}
function siteEntrances(out) {
  const o = withFootprintCaps(out);
  for (const { outline, base, top } of site.parts) {
    const ring = outline.map(([x, z]) => {
      const [a, , b] = P(x, 0, z);
      return [a, b];
    });
    extrude(o, 'lava', outwardRing(ring), base, top, stone, { bottom: true });
  }
}

export function buildLevel(o, level) {
  const cut = [28, 48, 72, 112][level],
    ringsHere = rings(cut);
  bowlShell(o, ringsHere, level);
  seating(o, ringsHere, level);
  athleticField(o, ringsHere, level);
  pressAndBeacons(o, level);
  eastWall(o, level);
  if (level >= 2) siteEntrances(o);
}
export const buildSkyline = outward((o) => buildLevel(o, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((o) => buildLevel(o, 1), { maxTriangles: 4000 });
export const buildStreet = outward((o) => buildLevel(o, 2));
export const buildCloseup = outward((o) => buildLevel(o, 3));
export const buildMaster = buildCloseup;
