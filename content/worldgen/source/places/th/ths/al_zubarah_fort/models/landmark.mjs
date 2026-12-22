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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.99 },
  dressed: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.97 },
  paving: { slot: 'roof', graph: 'concrete_plain', roughness: 0.99 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  dark: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
};

const { axis, front, shape } = site;
const { court, gate, round, square } = shape;
const ochre = rgb('baa07a'),
  cream = rgb('d1bd98'),
  sandstone = rgb('b7a382');
const clay = rgb('ab8b64'),
  shaded = rgb('766246'),
  plank = rgb('6e5339'),
  paving = rgb('beb6a6');
const iron = rgb('5c5548'),
  tau = Math.PI * 2;
const tint = (c, t) => c.map((p) => Math.min(1, Math.max(0, p + t)));
const W = ([u, y, v]) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => W([u, 0, v]).filter((_, i) => i !== 1);
const ring = (p) => outwardRing(p.map(X));
const rectangle = (a, b, c, d) =>
  ring([
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ]);
const box = (out, slot, a, b, c, d, y0, y1, tone) =>
  extrude(out, slot, rectangle(a, b, c, d), y0, y1, tone);
const faceList = (p) => p.map((a, i) => wallFace(a, p[(i + 1) % p.length]));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const wallPanel = (out, slot, F, a, b, low, high, depth, topDepth, tone) =>
  quad4(
    out,
    slot,
    F.P(a, low, depth),
    F.P(b, low, depth),
    F.P(b, high, topDepth),
    F.P(a, high, topDepth),
    tone,
  );

function gateFrame(out, tier, F, a, b) {
  const y = court.floor,
    high = y + gate.height,
    deep = -court.thickness;
  quad4(
    out,
    'dressed',
    F.P(a, high, 0),
    F.P(b, high, 0),
    F.P(b, high, deep),
    F.P(a, high, deep),
    cream,
  );
  quad4(out, 'dressed', F.P(a, y, deep), F.P(a, y, 0), F.P(a, high, 0), F.P(a, high, deep), clay);
  quad4(out, 'dressed', F.P(b, y, 0), F.P(b, y, deep), F.P(b, high, deep), F.P(b, high, 0), clay);
  fbox(out, 'dressed', F, a - 0.07, b + 0.07, y - 0.06, y + 0.065, deep - 0.12, 0.25, cream);
  if (tier === 0) return;
  for (const x of [a - 0.37, b + 0.37]) {
    fbox(out, 'stone', F, x - 0.205, x + 0.214, y - 0.08, y + 1.81, -0.14, 0.119, sandstone);
    fbox(out, 'timber', F, x - 0.21, x + 0.22, y + 1.76, y + 1.837, -0.019, 0.262, plank);
  }
  fbox(out, 'timber', F, a - 0.025, b + 0.03, high - 0.044, high + 0.188, -0.08, 0.262, plank);
  for (const d of [a, b - 0.09]) {
    fbox(out, 'timber', F, d, d + 0.087, y + 0.05, high - 0.09, -0.99, -0.284, plank);
    if (tier > 1)
      for (const at of [0.19, 0.68, 0.99, 1.43, 1.87, 2.14])
        fbox(out, 'iron', F, d - 0.011, d + 0.099, y + at, y + at + 0.036, -0.54, -0.45, iron);
  }
}

function enclosure(out, tier) {
  const outer = ring(court.outside),
    inner = ring(court.inside);
  const insetLoop = [
    [-12.68, -11.27],
    [12.97, -11.27],
    [12.78, 14.42],
    [-12.53, 15.71],
  ];
  extrude(out, 'paving', outer, -0.3, court.floor, shadeForFloor, {
    topSlot: 'paving',
    topColor: paving,
  });
  extrude(out, 'dressed', ring(insetLoop), court.roof - 0.3, court.roof, cream, {
    bottom: true,
    holes: [inner],
    topSlot: 'paving',
    topColor: tint(paving, -0.052),
  });
  for (const [i, F] of faceList(outer).entries()) {
    const entrance = dot(F.normal, front) > 0.94;
    const y = court.wall,
      z = -court.thickness,
      threshold = court.floor;
    const u = F.length * gate.position,
      a = u - gate.width / 2,
      b = u + gate.width / 2;
    const wall = (a, b, lo, hi) => {
      wallPanel(out, 'wall', F, a, b, lo, hi, 0, -0.035, tint(ochre, (i - 1.5) * 0.019));
      wallPanel(out, 'wall', F, b, a, lo, hi, z, z + 0.043, cream);
      quad4(
        out,
        'dressed',
        F.P(a, hi, z + 0.043),
        F.P(b, hi, z + 0.043),
        F.P(b, hi, -0.035),
        F.P(a, hi, -0.035),
        cream,
      );
    };
    if (entrance) {
      wall(0, a, -0.52, y);
      wall(b, F.length, -0.52, y);
      wall(a, b, threshold + gate.height, y);
      gateFrame(out, tier, F, a, b);
    } else wall(0, F.length, -0.52, y);
    for (const [from, to] of entrance
      ? [
          [0, a],
          [b, F.length],
        ]
      : [[0, F.length]]) {
      fbox(out, 'stone', F, from, to, -0.23, 0.309, -0.028, 0.078, sandstone);
      if (tier > 0) fbox(out, 'dressed', F, from, to, y - 0.11, y + 0.064, -0.99, -0.018, cream);
      if (tier > 1) {
        const count = Math.floor((to - from) / 0.87);
        for (let j = 0; j < count; j++) {
          const x = from + ((j + 0.62) * (to - from)) / count;
          const h = y - 0.594 - ((i + j) % 4) * 0.036;
          wallPanel(
            out,
            'dark',
            F,
            x - 0.05,
            x + 0.05,
            h,
            h + 0.096,
            -0.024,
            -0.024,
            tint(shaded, -0.091),
          );
          if (tier > 2 && j % 3 !== 1) {
            const y = 0.52 + ((i * 19 + j * 27) % 17) * 0.082;
            wallPanel(
              out,
              'stone',
              F,
              x - 0.088,
              x + 0.137,
              y,
              y + 0.043,
              0.003,
              0.003,
              tint(clay, (j % 4) * 0.018),
            );
          }
        }
      }
    }
  }
  box(out, 'wall', 13.22, 15.77, -11.71, -10.68, -0.45, court.wall - 0.13, ochre);
  for (const [i, F] of faceList(inner).entries()) {
    const south = dot(F.normal, front) > 0.91;
    const inward = facade(
      F.P(F.length, 0, 0).filter((_, i) => i !== 1),
      F.along.map((x) => -x),
    );
    const n = tier === 0 ? 3 : 6;
    for (let j = 0; j <= n; j++) {
      const x = 0.27 + ((F.length - 0.54) * j) / n;
      const [px, , pz] = inward.P(x, 0, 0);
      const gateX = px * axis[0] + pz * axis[1];
      if (south && gateX > 6.55) continue;
      if (i > 0 && j === n) continue;
      const w = j === 0 ? 0.244 : 0.173;
      fbox(out, 'wall', inward, x - w, x + w, court.floor, court.roof - 0.2, -0.19, 0.153, cream);
      if (tier > 0) {
        fbox(
          out,
          'dressed',
          inward,
          x - w - 0.055,
          x + w + 0.055,
          court.floor,
          court.floor + 0.153,
          -0.218,
          0.205,
          tint(cream, 0.058),
        );
        fbox(
          out,
          'dressed',
          inward,
          x - w - 0.036,
          x + w + 0.036,
          court.roof - 0.457,
          court.roof - 0.286,
          -0.228,
          0.209,
          tint(cream, 0.033),
        );
      }
    }
    if (tier > 0) {
      for (let j = 0; j < n; j++) {
        const x = 0.42 + ((F.length - 0.67) * (j + 0.56)) / n;
        const [wx, , wz] = inward.P(x, 0, 0),
          u = wx * axis[0] + wz * axis[1];
        if (south && u > 6.1) continue;
        const wd = j % 3 === 1 ? 0.46 : 0.33,
          low = j % 3 === 1 ? court.floor : 0.6;
        fbox(
          out,
          'wall',
          inward,
          x - 0.54,
          x + 0.54,
          low - 0.042,
          2.34,
          -3.06,
          -2.88,
          tint(ochre, 0.034),
        );
        wallPanel(
          out,
          'dark',
          inward,
          x - wd,
          x + wd,
          low,
          2.19,
          -2.873,
          -2.873,
          tint(shaded, -0.193),
        );
        if (tier > 1)
          for (const f of [-1, 1])
            fbox(
              out,
              'timber',
              inward,
              x + f * wd - 0.043,
              x + f * wd + 0.045,
              low,
              2.23,
              -2.907,
              -2.837,
              plank,
            );
      }
    }
  }
}
const shadeForFloor = tint(paving, -0.144);

function finial(out, F, a, b, y, h, tone, silhouette) {
  const left = a + (b - a) * 0.13,
    right = b - (b - a) * 0.13,
    m = (a + b) / 2,
    d = -0.17;
  if (silhouette) {
    const tip = F.P(m, y + h, 0),
      A = F.P(a, y, -d),
      B = F.P(b, y, -d),
      C = F.P(b, y, d),
      D = F.P(a, y, d);
    tri(out, 'dressed', A, B, tip, tone);
    tri(out, 'dressed', B, C, tip, tone);
    tri(out, 'dressed', C, D, tip, tone);
    tri(out, 'dressed', D, A, tip, tone);
    return;
  }
  for (const s of [-1, 1]) {
    const q = [
      F.P(a, y, s * d),
      F.P(b, y, s * d),
      F.P(right, y + h * 0.53, s * d),
      F.P(m, y + h, s * d),
      F.P(left, y + h * 0.53, s * d),
    ];
    const face = s === -1 ? q : q.toReversed();
    tri(out, 'dressed', face[0], face[1], face[2], tone);
    tri(out, 'dressed', face[0], face[2], face[3], tone);
    tri(out, 'dressed', face[0], face[3], face[4], tone);
  }
  const path = [
    [a, y],
    [left, y + h * 0.53],
    [m, y + h],
    [right, y + h * 0.53],
    [b, y],
  ];
  for (const [i, [a, lo]] of path.slice(0, -1).entries()) {
    const [b, hi] = path[i + 1];
    quad4(out, 'dressed', F.P(a, lo, d), F.P(b, hi, d), F.P(b, hi, -d), F.P(a, lo, -d), tone);
  }
}

function roundTower(out, tier, { center: [u, v], radius, height, merlons }, seed) {
  const count = [8, 16, 26, 36][tier],
    top = height - 0.46;
  const ringAt = (r) =>
    ring(
      Array.from({ length: count }, (_, i) => {
        const a = (tau * i) / count;
        return [u + r * Math.cos(a), v + r * Math.sin(a)];
      }),
    );
  const radiusAt = radius * 0.83;
  const steps = [
    [-0.45, radius],
    [0.48, radius],
    [0.92, radius * 0.904],
    [top, radiusAt],
  ];
  for (const [j, [lo, r]] of steps.slice(0, -1).entries()) {
    const [hi, next] = steps[j + 1],
      a = ringAt(r),
      b = ringAt(next);
    for (let i = 0; i < count; i++) {
      const k = (i + 1) % count;
      const pos = ([x, z], y) => [x, y, z];
      const tone = tint(j < 2 ? sandstone : ochre, (((i * 7 + seed * 13) % 9) - 4) * 0.012);
      quad4(
        out,
        j === 0 ? 'stone' : j === 1 ? 'dressed' : 'wall',
        pos(a[i], lo),
        pos(a[k], lo),
        pos(b[k], hi),
        pos(b[i], hi),
        tone,
      );
      if (j === 2 && tier > 1) {
        const across = (f, g) => {
          const edge = (p, q, t) => p.map((x, k) => x + (q[k] - x) * t);
          const y = lo + (hi - lo) * g;
          const p = edge(edge(a[i], a[k], f), edge(b[i], b[k], f), g);
          const d = Math.hypot(...p.map((x, i) => x - X([u, v])[i]));
          return [
            ((p[0] - X([u, v])[0]) * 0.005) / d + p[0],
            y,
            ((p[1] - X([u, v])[1]) * 0.005) / d + p[1],
          ];
        };
        for (const [n, y] of [
          [0.36, 0.29],
          [0.61, 0.56],
          [0.43, 0.85],
        ]) {
          if ((i * 13 + seed * 5) % 9 > 6) continue;
          const width = 0.051 + ((seed + i) % 4) * 0.012;
          quad4(
            out,
            'dark',
            across(n - width, y - 0.009),
            across(n + width, y - 0.009),
            across(n + width, y + 0.007),
            across(n - width, y + 0.007),
            tint(shaded, -0.26),
          );
        }
        if (tier > 2)
          for (const y of [0.19, 0.43, 0.69]) {
            const adj = (i % 3) * 0.009,
              x = 0.16 + (i % 5) * 0.057;
            quad4(
              out,
              'stone',
              across(x, y + adj),
              across(x + 0.18, y + adj),
              across(x + 0.18, y + adj + 0.009),
              across(x, y + adj + 0.012),
              tint(sandstone, 0.044),
            );
          }
      }
    }
  }
  const outer = ringAt(radiusAt),
    inner = ringAt(radiusAt - 0.304);
  extrude(out, 'wall', outer, top - 0.33, top - 0.253, ochre, {
    topSlot: 'paving',
    topColor: tint(paving, -0.06),
  });
  extrude(out, 'dressed', outer, top - 0.266, top, cream, { holes: [inner] });
  const peaks = tier === 0 ? 9 : merlons;
  const span = tau / peaks;
  const centerRadius = radiusAt - 0.117;
  const at = (a) => X([u + centerRadius * Math.cos(a), v + centerRadius * Math.sin(a)]);
  for (let j = 0; j < peaks; j++) {
    const a = (j + 0.32) * span;
    const F = wallFace(at(a + span * 0.321), at(a - span * 0.321));
    finial(
      out,
      F,
      0,
      F.length,
      top - 0.034,
      0.47 + ((seed * 7 + j) % 4) * 0.022,
      tint(cream, (((j + seed) % 5) - 2) * 0.015),
      tier === 0,
    );
  }
}

function squareTower(out, tier) {
  const [a, b, c, d] = square.bounds,
    h = square.height;
  const foot = rectangle(a, b, c, d),
    top = rectangle(a + 0.08, b - 0.08, c + 0.08, d - 0.08);
  extrude(out, 'stone', foot, -0.38, 0.52, sandstone);
  for (const [i, F] of faceList(top).entries()) {
    const hue = tint(ochre, (i - 1.5) * 0.019);
    wallPanel(out, 'wall', F, 0, F.length, 0.42, h - 0.54, 0, 0, hue);
    if (tier > 0) {
      const x = F.length * 0.57,
        w = 0.44;
      fbox(out, 'timber', F, x - w, x + w, 4.11, 5.69, 0.007, 0.044, tint(plank, -0.07));
      if (tier > 1)
        for (const k of [0.32, 0.69]) {
          const a = x - w + 2 * w * k;
          fbox(out, 'timber', F, a - 0.016, a + 0.017, 4.13, 5.64, 0.041, 0.075, plank);
        }
    }
    const count = tier === 0 ? 4 : 8;
    for (let i = 0; i < count; i++) {
      const l = F.length / count;
      finial(
        out,
        F,
        l * (i + 0.14),
        l * (i + 0.86),
        h - 0.46,
        0.47 + ((i * 11) % 4) * 0.019,
        cream,
        tier === 0,
      );
    }
  }
  const inner = rectangle(a + 0.38, b - 0.38, c + 0.37, d - 0.36);
  extrude(out, 'wall', top, h - 0.81, h - 0.71, ochre, { topSlot: 'paving', topColor: paving });
  extrude(out, 'dressed', top, h - 0.73, h - 0.45, cream, { holes: [inner] });
  if (tier > 1) {
    const u = (a + b) / 2,
      v = (c + d) / 2;
    box(out, 'iron', u - 0.021, u + 0.026, v - 0.024, v + 0.022, h - 0.7, h + 3.78, iron);
    const top = h + 3.72;
    const flag = (x, t) =>
      W([u + x, top - 0.81 * t - 0.036 * x, v - 0.015 + Math.sin(x * 3.9) * 0.063]);
    const cloth = (a, b, c, d, tone) => {
      const q = [flag(...a), flag(...b), flag(...c), flag(...d)];
      quad4(out, 'dark', ...q, tone);
      quad4(out, 'dark', ...q.toReversed(), tone);
    };
    const white = rgb('e9e5da'),
      maroon = rgb('6f2839');
    for (let i = 0; i < 18; i++) {
      const t = i / 18,
        s = (i + 1) / 18,
        a = i % 2 === 0 ? 0.339 : 0.449,
        b = i % 2 === 0 ? 0.449 : 0.339;
      cloth([0.023, t], [a, t], [b, s], [0.023, s], white);
      cloth([a, t], [1.52, t], [1.52, s], [b, s], maroon);
    }
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  enclosure(out, tier);
  for (const [i, tower] of round.entries()) roundTower(out, tier, tower, i);
  squareTower(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
