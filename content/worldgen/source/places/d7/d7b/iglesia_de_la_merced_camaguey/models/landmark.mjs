import { createRequire } from 'node:module';
import {
  extrude,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  spire,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const worldgenRequire = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { default: earcut } = worldgenRequire('earcut');

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  render: { slot: 'trim', graph: 'plaster_tadelakt', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const {
  axis,
  front,
  shape: { outlineUv, courtUv, towerCentre, foundation, frontGallery, nave, entry, bellTower },
} = site;
const X = ([u, v]) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const white = rgb('ddd0bb'),
  ivory = rgb('d6cbb6'),
  faded = rgb('c8b9a4');
const claret = rgb('81534a'),
  lip = rgb('9f6757'),
  pink = rgb('ac7565');
const adobe = rgb('b17a63'),
  sienna = rgb('ab7158'),
  tile = rgb('a5664f'),
  roofShadow = rgb('835344');
const limeBase = rgb('a88d77'),
  limestone = rgb('b6a489'),
  shadow = rgb('5e453d'),
  black = rgb('342621');
const leaf = rgb('5a4138'),
  bronze = rgb('626150'),
  inkBlue = rgb('464d57');
const frontFrame = { P: (u, y, d) => P(u, y, nave.v + d) };
const panel = (out, slot, F, a, b, y0, y1, d, color) => {
  if (b - a > 1e-5 && y1 - y0 > 1e-5)
    quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
};
const box = (out, slot, F, a, b, y0, y1, d0, d1, color, bottom = true) =>
  fbox(out, slot, F, a, b, y0, y1, d0, d1, color, { bottom });
const uvBox = (out, slot, a, b, y0, y1, d0, d1, color, bottom = true) =>
  box(out, slot, { P }, a, b, y0, y1, d0, d1, color, bottom);
const openingExt = (out, F, u, y, w, h, options = {}) =>
  opening(out, F, u, y, w, h, {
    glassSlot: 'recess',
    glass: black,
    frameSlot: 'render',
    frame: ivory,
    frameWidth: 0.11,
    frameDepth: 0.09,
    ...options,
  });

function archProfile(center, half, spring, steps) {
  return roundArch(half, steps).map(([u, y], i) => [
    center + u,
    spring + (i === 0 || i === steps ? 0 : y),
  ]);
}

function jambs(out, F, lo, hi, o, head, thickness, color, stops) {
  const [a, b] = [o.u - o.r, o.u + o.r];
  const arc = archProfile(o.u, o.r, o.spring, stops);
  panel(out, 'plaster', F, lo, a, o.base, head, 0, color);
  panel(out, 'plaster', F, b, hi, o.base, head, 0, color);
  for (let i = 0; i < stops; i++) {
    const [p, q] = arc.slice(i, i + 2);
    quad4(
      out,
      'plaster',
      F.P(p[0], p[1], 0),
      F.P(q[0], q[1], 0),
      F.P(q[0], head, 0),
      F.P(p[0], head, 0),
      color,
    );
    quad4(
      out,
      'stone',
      F.P(p[0], p[1], 0),
      F.P(p[0], p[1], -thickness),
      F.P(q[0], q[1], -thickness),
      F.P(q[0], q[1], 0),
      shadow,
    );
  }
  quad4(
    out,
    'stone',
    F.P(a, o.base, 0),
    F.P(a, o.base, -thickness),
    F.P(a, o.spring, -thickness),
    F.P(a, o.spring, 0),
    shadow,
  );
  quad4(
    out,
    'stone',
    F.P(b, o.base, -thickness),
    F.P(b, o.base, 0),
    F.P(b, o.spring, 0),
    F.P(b, o.spring, -thickness),
    shadow,
  );
  if (o.capped) {
    panel(out, 'recess', F, a, b, o.base, o.spring, -thickness, black);
    for (let i = 0; i < stops; i++) {
      const [p, q] = arc.slice(i, i + 2);
      if (p[1] === o.spring)
        tri(
          out,
          'recess',
          F.P(p[0], o.spring, -thickness),
          F.P(q[0], o.spring, -thickness),
          F.P(q[0], q[1], -thickness),
          black,
        );
      else if (q[1] === o.spring)
        tri(
          out,
          'recess',
          F.P(p[0], o.spring, -thickness),
          F.P(q[0], o.spring, -thickness),
          F.P(p[0], p[1], -thickness),
          black,
        );
      else
        quad4(
          out,
          'recess',
          F.P(p[0], o.spring, -thickness),
          F.P(q[0], o.spring, -thickness),
          F.P(q[0], q[1], -thickness),
          F.P(p[0], p[1], -thickness),
          black,
        );
    }
  }
}

function archBorder(out, F, o, extra, depth, color, steps) {
  const inside = archProfile(o.u, o.r, o.spring, steps),
    outside = archProfile(o.u, o.r + extra, o.spring, steps);
  const slot = 'render';
  for (let i = 0; i < steps; i++) {
    const [a, b] = inside.slice(i, i + 2),
      [d, c] = outside.slice(i, i + 2);
    quad4(
      out,
      slot,
      F.P(a[0], a[1], depth),
      F.P(b[0], b[1], depth),
      F.P(c[0], c[1], depth),
      F.P(d[0], d[1], depth),
      color,
    );
  }
  for (const n of [-1, 1]) {
    const [a, b] = [o.u + n * o.r, o.u + n * (o.r + extra)].sort((x, y) => x - y);
    panel(out, slot, F, a, b, o.base, o.spring, depth, color);
  }
}

function band(out, F, a, b, y, thick, outward, color) {
  box(out, 'render', F, a, b, y, y + thick, -0.019, outward, color);
}

function archFacade(out, level) {
  const F = frontFrame,
    mid = entry.u,
    lo = nave.a,
    hi = nave.b,
    H = 9.793;
  const entryOpening = {
    u: mid,
    r: 1.64,
    base: entry.threshold,
    spring: entry.threshold + 3.04,
    capped: true,
  };
  const steps = level === 0 ? 4 : level === 1 ? 8 : 18;
  panel(out, 'stone', F, lo, hi, foundation, entry.threshold, 0, limeBase);
  jambs(out, F, lo, hi, entryOpening, H, 0.83, white, steps);
  archBorder(out, F, entryOpening, 0.294, 0.036, claret, steps);
  if (level > 0) archBorder(out, F, entryOpening, 0.126, 0.062, lip, steps);
  const flanks = [lo + 0.06, hi - 0.06];
  for (const [i, u] of [lo + 4.5, hi - 4.45].entries()) {
    if (level !== 0) {
      openingExt(out, F, u, entry.threshold + 0.12, 1.77, 2.46, {
        frame: ivory,
        frameWidth: 0.195,
        d: 0.025,
        glass: leaf,
      });
      openingExt(out, F, u, 6.06, 0.82, 0.82, {
        head: 'round',
        d: 0.02,
        frameWidth: 0.154,
        frame: lip,
        glass: inkBlue,
      });
    } else
      panel(
        out,
        'recess',
        F,
        u - 0.86,
        u + 0.86,
        entry.threshold + 0.129,
        entry.threshold + 2.49,
        0.026,
        leaf,
      );
    const y = entry.threshold + 3.168,
      dx = 1.24,
      shade = claret;
    band(out, F, u - dx - 0.25, u + dx + 0.25, y, 0.153, 0.21, shade);
    const wallPoints = [
      [u - dx, y + 0.11],
      [u, y + 0.996],
      [u + dx, y + 0.11],
    ];
    for (let j = 0; j < 2; j++) {
      const [a, b] = wallPoints.slice(j, j + 2);
      quad4(
        out,
        'render',
        F.P(a[0], a[1], 0.113),
        F.P(b[0], b[1], 0.113),
        F.P(b[0], b[1] + 0.18, 0.17),
        F.P(a[0], a[1] + 0.18, 0.17),
        shade,
      );
    }
    if (level > 1) {
      const s = flanks[i];
      const a = i === 0 ? s : s - 0.32,
        b = i === 0 ? s + 0.32 : s;
      box(out, 'render', F, a, b, 2.012, 11.23, -0.063, 0.198, lip, false);
      band(out, F, u - dx - 0.329, u + dx + 0.33, y + 0.12, 0.097, 0.26, lip);
    }
  }
  openingExt(out, F, mid, 6.504, 1.59, 2.11, {
    d: 0.027,
    frame: ivory,
    glass: inkBlue,
    frameWidth: 0.17,
  });
  band(out, F, mid - 3.669, mid + 3.669, 5.171, 0.326, 0.308, claret);
  band(out, F, mid - 3.64, mid + 3.64, 5.498, 0.141, 0.382, lip);
  band(out, F, mid - 1.266, mid + 1.266, 8.79, 0.229, 0.113, claret);
  if (level > 0) {
    openingExt(out, F, mid, 9.068, 0.65, 0.622, {
      head: 'round',
      d: 0.025,
      frameWidth: 0.08,
      frame: lip,
      glass: shadow,
    });
    for (const s of [-1, 1]) {
      const u = mid + s * 2.364;
      box(
        out,
        'plaster',
        F,
        u - 0.158,
        u + 0.158,
        entry.threshold,
        5.111,
        -0.095,
        0.161,
        ivory,
        false,
      );
      band(out, F, u - 0.266, u + 0.266, 4.809, 0.308, 0.249, lip);
      box(out, 'plaster', F, u - 0.18, u + 0.18, 5.729, 12.425, -0.086, 0.149, ivory, false);
      band(out, F, u - 0.227, u + 0.227, 11.982, 0.313, 0.208, claret);
      band(out, F, u - 0.231, u + 0.231, 5.768, 0.162, 0.183, lip);
    }
  }
  for (const [a, b] of [
    [lo, mid - 3.545],
    [mid + 3.545, hi],
  ]) {
    const side = b < mid ? -1 : 1;
    const blocks = level === 0 ? 3 : level === 1 ? 8 : 14;
    const p = (u) => {
      const outer = side < 0 ? a : b,
        inner = side < 0 ? b : a;
      const t = Math.abs((u - inner) / (outer - inner));
      return 10.733 + 2.217 * (1 - t) * (1 - t);
    };
    const halfDepth = 0.347;
    for (let j = 0; j < blocks; j++) {
      const u = a + ((b - a) * j) / blocks,
        v = a + ((b - a) * (j + 1)) / blocks,
        s = p(u),
        t = p(v);
      quad4(out, 'plaster', F.P(u, H, 0), F.P(v, H, 0), F.P(v, t, 0), F.P(u, s, 0), white);
      quad4(
        out,
        'render',
        F.P(u, s - 0.22, 0.073),
        F.P(v, t - 0.22, 0.073),
        F.P(v, t + 0.012, 0.113),
        F.P(u, s + 0.012, 0.113),
        claret,
      );
      quad4(
        out,
        'render',
        F.P(u, s + 0.012, 0.113),
        F.P(v, t + 0.012, 0.113),
        F.P(v, t - 0.036, -halfDepth),
        F.P(u, s - 0.036, -halfDepth),
        lip,
      );
      quad4(
        out,
        'plaster',
        F.P(v, H, -halfDepth),
        F.P(u, H, -halfDepth),
        F.P(u, s, -halfDepth),
        F.P(v, t, -halfDepth),
        faded,
      );
    }
  }
  panel(out, 'plaster', F, mid - 3.544, mid + 3.544, H, 12.99, 0, white);
  const y0 = entry.threshold - 0.081;
  uvBox(
    out,
    'stone',
    mid - 2.078,
    mid + 2.078,
    y0,
    entry.threshold,
    nave.v - 0.14,
    nave.v + 0.49,
    limestone,
  );
}

function frontRange(out, level) {
  const F = frontFrame,
    lo = frontGallery.northU,
    hi = frontGallery.southU;
  panel(out, 'stone', F, lo, hi, foundation, 1.019, 0, limeBase);
  panel(out, 'plaster', F, lo, hi, 1.019, frontGallery.eaves, 0, pink);
  band(out, F, lo, hi, 4.033, 0.201, 0.066, ivory);
  band(out, F, lo, hi, 7.414, 0.219, 0.097, lip);
  band(out, F, lo, hi, 7.85, 0.18, 0.073, claret);
  const count = level === 0 ? 5 : 7;
  for (let i = 0; i < count; i++) {
    const u = lo + 4.332 + ((hi - lo - 8.232) * i) / (count - 1);
    const g = (u + 30) / 5,
      k = Math.floor(g);
    const samples = frontGallery.thresholdSamples;
    const ground = samples[k] + (samples[k + 1] - samples[k]) * (g - k);
    const lower = Math.max(1.105, ground + 0.36);
    for (const [y, h] of [
      [lower, 3.781 - lower],
      [4.67, 2.38],
    ]) {
      if (level === 0) panel(out, 'recess', F, u - 0.79, u + 0.79, y, y + h, 0.025, inkBlue);
      else if (level === 1) {
        panel(out, 'render', F, u - 0.976, u + 0.976, y - 0.119, y + h + 0.119, 0.017, ivory);
        panel(out, 'recess', F, u - 0.835, u + 0.835, y, y + h, 0.031, inkBlue);
      } else
        openingExt(out, F, u, y, 1.69, h, {
          d: 0.033,
          frameWidth: 0.144,
          glass: inkBlue,
          mullions: 1,
          transoms: 1,
          mullionColor: woodTone(),
        });
    }
    if (level > 1 && i % 2 === 1) {
      box(out, 'metal', F, u - 0.82, u + 0.82, 4.683, 4.743, 0.068, 0.282, shadow);
      box(out, 'metal', F, u - 0.82, u + 0.82, 5.404, 5.445, 0.123, 0.278, shadow);
      for (let j = 0; j < 5; j++) {
        const x = u - 0.76 + (1.52 * j) / 4;
        box(out, 'metal', F, x - 0.018, x + 0.018, 4.729, 5.418, 0.234, 0.274, shadow, false);
      }
    }
  }
}
const woodTone = () => rgb('5d645e');

function roofCap(out, footprint, a, b, wall, tileColor) {
  extrude(out, 'plaster', footprint, a, b, wall, { top: false });
  roofPlane(out, footprint, b, tileColor);
}
function roofPlane(out, footprint, level, tileColor) {
  const indices = earcut(footprint.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [p, q, r] = indices.slice(i, i + 3).map((j) => footprint[j]);
    const ccw = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) < 0;
    const vertices = (ccw ? [p, q, r] : [p, r, q]).map(([x, z]) => [x, level, z]);
    tri(out, 'roof', ...vertices, tileColor);
  }
}

function simpleWalls(out, level) {
  const ringWorld = outwardRing(outlineUv.map(X));
  for (let i = 0; i < ringWorld.length; i++) {
    const F = wallFace(ringWorld[i], ringWorld[(i + 1) % ringWorld.length]);
    const near = [ringWorld[i], ringWorld[(i + 1) % ringWorld.length]].every(
      ([x, z]) => x * front[0] + z * front[1] > 30.98,
    );
    if (near) continue;
    panel(out, 'stone', F, 0, F.length, foundation, 1.019, 0, limeBase);
    const church = [ringWorld[i], ringWorld[(i + 1) % ringWorld.length]].every(
      ([x, z]) => x * axis[0] + z * axis[1] > 4.99,
    );
    const h = church ? 9.77 : 7.714;
    panel(out, 'plaster', F, 0, F.length, 1.019, h, 0, church ? white : pink);
    if (level > 0 && F.length > 7.8) {
      const count = Math.floor(F.length / (church ? 9 : 5.3));
      for (let j = 0; j < count; j++) {
        const u = (F.length * (j + 0.5)) / count;
        if (level === 1) panel(out, 'recess', F, u - 0.44, u + 0.44, 4.243, 6.083, 0.025, inkBlue);
        else
          openingExt(
            out,
            F,
            u,
            church ? 5.431 : 4.243,
            church ? 0.94 : 1.31,
            church ? 2.17 : 1.84,
            { d: 0.025, glass: inkBlue, frame: ivory, frameWidth: 0.094 },
          );
      }
    }
  }
  const court = outwardRing(courtUv.map(X)).reverse();
  const high = [courtUv[0][0], courtUv[3][0]];
  for (let i = 0; i < court.length; i++) {
    const start = court[i],
      end = court[(i + 1) % court.length],
      F = wallFace(start, end);
    const church = [start, end].every(([x, z]) => x * axis[0] + z * axis[1] > high[0] - 0.12);
    const wallH = church ? 9.77 : 7.71;
    panel(out, 'plaster', F, 0, F.length, foundation, wallH, 0, faded);
    if (level > 0) {
      const n = Math.floor(F.length / (church ? 6.3 : 5.15));
      for (let j = 0; j < n; j++) {
        const u = (F.length * (j + 0.5)) / n;
        if (level === 1) {
          panel(out, 'recess', F, u - 0.79, u + 0.79, 1.03, 3.78, 0.02, shadeTone());
          panel(out, 'recess', F, u - 0.65, u + 0.65, 4.86, 6.57, 0.021, inkBlue);
        } else {
          openingExt(out, F, u, 1.03, 1.62, 2.84, {
            head: 'round',
            d: 0.028,
            glass: shadow,
            frame: ivory,
            frameWidth: 0.13,
          });
          openingExt(out, F, u, 4.86, 1.32, 1.82, {
            d: 0.03,
            glass: inkBlue,
            frame: ivory,
            frameWidth: 0.105,
          });
        }
      }
    }
  }
}

const shadeTone = () => rgb('765c4b');

function roofs(out, level) {
  const [courtSw, courtNw, courtNe, courtSe] = courtUv;
  const cU = (courtSw[0] + courtSe[0]) * 0.5;
  const [p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13] = outlineUv;
  const naveStart = 6.339;
  const naveEnd = 30.115;
  const naveMid = (naveStart + naveEnd) * 0.5;
  const westGallery = [[p0[0], p0[1]], [cU, 31.105], courtSw, courtNw, [p0[0], courtNw[1]]];
  const middleGallery = [courtNw, courtNe, [p1[0], courtNe[1]], [p0[0], courtNw[1]]];
  const eastGallery = [[p1[0], courtNe[1]], courtNe, courtSe, p4, p3, p2, p1];
  roofCap(out, westGallery.map(X), 7.691, 8.034, pink, tile);
  roofCap(out, middleGallery.map(X), 7.532, 7.866, faded, sienna);
  roofCap(out, eastGallery.map(X), 7.52, 7.882, sienna, tile);
  const span = naveEnd - naveStart;
  gableRoof(
    out,
    'roof',
    X([naveMid, 30.627]),
    X([naveMid, -24.11]),
    span,
    nave.eaves,
    nave.roofRidge,
    tile,
    { overhang: 0.145, endSlot: 'plaster', endColor: white },
  );
  roofPlane(out, [p4, p5, p6, p7].map(X), 9.819, sienna);
  const westJoint = [nave.a, 31.105];
  for (const [a, b] of [
    [p4, courtSe],
    [courtSw, westJoint],
  ]) {
    const F = wallFace(X(a), X(b));
    panel(out, 'plaster', F, 0, F.length, 7.714, nave.eaves + 0.012, 0, ivory);
  }
  roofPlane(
    out,
    [westJoint, courtSw, courtSe, p4, [naveStart + 0.06, -24.08], [naveStart + 0.06, 30.81]].map(X),
    nave.eaves - 0.031,
    sienna,
  );
  roofPlane(
    out,
    [
      p7,
      p8,
      p9,
      p10,
      p11,
      p12,
      p13,
      [naveEnd - 0.41, 30.82],
      [naveEnd - 0.374, -5.15],
      [p9[0] - 0.313, p9[1] + 0.051],
      [p7[0] - 0.261, p7[1] + 0.227],
    ].map(X),
    9.766,
    adobe,
  );
  const dome = X([14.817, -32.202]);
  lathe(
    out,
    'plaster',
    dome,
    [
      [9.799, 6.191, 6.191],
      [11.655, 6.12, 6.12],
    ],
    8,
    ivory,
  );
  lathe(
    out,
    'roof',
    dome,
    [
      [11.622, 6.214, 6.214],
      [13.81, 4.243, 4.243],
      [14.67, 1.631, 1.631],
      [14.729, 0.514, 0.514],
    ],
    8,
    roofShadow,
  );
  lathe(
    out,
    'stone',
    dome,
    [
      [14.69, 0.514, 0.514],
      [15.129, 0.468, 0.468],
      [15.38, 0.23, 0.23],
    ],
    8,
    limestone,
  );
  if (level > 0) {
    for (let i = 0; i < 5; i++) {
      const p = 8.367 + i * 2.733;
      uvBox(
        out,
        'roof',
        p,
        p + 0.07,
        nave.roofRidge - 0.059,
        nave.roofRidge + 0.04,
        -23.931,
        -23.301,
        roofShadow,
        false,
      );
    }
  }
  if (level > 1) {
    const segments = level === 2 ? 16 : 33;
    for (let i = 0; i < segments; i++) {
      const v = -23.745 + i * (54.03 / segments);
      uvBox(
        out,
        'roof',
        naveMid - 0.091,
        naveMid + 0.091,
        nave.roofRidge - 0.071,
        nave.roofRidge + 0.141,
        v,
        v + 52.41 / segments,
        adobe,
        false,
      );
    }
  }
}

function towerFrames(yMin, yMax, width, depth) {
  const [u, v] = towerCentre,
    a = width * 0.5,
    b = depth * 0.5;
  return [
    { P: (c, y, n) => P(u + c, y, v + b + n), half: a },
    { P: (c, y, n) => P(u + a + n, y, v - c), half: b },
    { P: (c, y, n) => P(u - c, y, v - b - n), half: a },
    { P: (c, y, n) => P(u - a - n, y, v + c), half: b },
  ].map((F) => ({ ...F, yMin, yMax }));
}

function cornice(out, [u, v], width, depth, y, height, color) {
  uvBox(
    out,
    'render',
    u - width / 2,
    u + width / 2,
    y,
    y + height,
    v - depth / 2,
    v + depth / 2,
    color,
  );
}

function belfry(out, level) {
  const { width, depth, base, lowerTop, upperTop, crown } = bellTower;
  const [u, v] = towerCentre;
  for (const [y, w, d, h] of [
    [base, width, depth, 4.195],
    [lowerTop - 0.148, width + 0.487, depth + 0.423, 0.452],
    [upperTop - 0.166, width + 0.281, depth + 0.274, 0.288],
  ]) {
    cornice(out, towerCentre, w, d, y, h, y === base ? white : claret);
  }
  for (const [k, minY, maxY, w, d, span] of [
    [0, 13.55, lowerTop - 0.14, width, depth, 1.116],
    [1, lowerTop + 0.304, upperTop - 0.161, width - 0.248, depth - 0.219, 0.943],
  ]) {
    const steps = level === 0 ? 4 : level === 1 ? 8 : 14;
    for (const F of towerFrames(minY, maxY, w, d)) {
      const opening = { u: 0, r: span, base: minY, spring: maxY - span - 0.375, capped: false };
      jambs(out, F, -F.half, F.half, opening, maxY, 0.441, ivory, steps);
      if (level > 0) {
        archBorder(out, F, opening, 0.173, 0.073, lip, steps);
        for (const s of [-1, 1]) {
          const a = s * (F.half - 0.288);
          box(out, 'plaster', F, a - 0.145, a + 0.145, minY, maxY, -0.023, 0.132, white, false);
        }
      }
      if (level > 1) band(out, F, -F.half, F.half, minY, 0.196, 0.104, claret);
    }
    const b = X(towerCentre);
    const bellTop = maxY - 0.42;
    const bellBottom = bellTop - 1.35 - k * 0.06;
    if (level > 0)
      lathe(
        out,
        'metal',
        b,
        [
          [bellBottom, 0.644, 0.644],
          [bellBottom + 0.28, 0.448, 0.448],
          [bellTop - 0.18, 0.309, 0.309],
          [bellTop, 0.189, 0.189],
        ],
        level > 1 ? 14 : 8,
        bronze,
        { capBottom: true },
      );
    if (level > 1)
      uvBox(out, 'metal', u - 0.06, u + 0.06, bellTop - 0.002, maxY, v - 0.064, v + 0.064, shadow);
  }
  cornice(out, towerCentre, width + 0.264, depth + 0.273, upperTop + 0.155, 0.247, lip);
  const cap = X(towerCentre);
  lathe(
    out,
    'render',
    cap,
    [
      [upperTop + 0.39, 3.09, 2.858],
      [crown - 0.29, 2.06, 1.9],
      [crown + 0.419, 1.024, 0.929],
      [crown + 0.523, 0.231, 0.221],
    ],
    8,
    claret,
  );
  lathe(
    out,
    'stone',
    cap,
    [
      [crown + 0.468, 0.21, 0.21],
      [crown + 0.809, 0.184, 0.184],
      [crown + 0.92, 0.105, 0.105],
    ],
    8,
    ivory,
  );
  for (const s of [-1, 1]) {
    for (const q of [-1, 1]) {
      const x = u + s * (width * 0.5 - 0.522),
        z = v + q * (depth * 0.5 - 0.49);
      uvBox(
        out,
        'plaster',
        x - 0.382,
        x + 0.382,
        upperTop + 0.298,
        crown - 0.294,
        z - 0.377,
        z + 0.377,
        white,
      );
      uvBox(
        out,
        'render',
        x - 0.451,
        x + 0.451,
        crown - 0.316,
        crown - 0.083,
        z - 0.441,
        z + 0.441,
        lip,
      );
      spire(out, 'render', X([x, z]), 0.432, 4, crown - 0.089, 0.543, roofShadow, {
        rotation: Math.PI * 0.25,
      });
    }
  }
  const z = 0.062;
  uvBox(out, 'metal', u - z, u + z, crown + 0.899, bellTower.tip, v - z, v + z, shadow, false);
  uvBox(
    out,
    'metal',
    u - 0.592,
    u + 0.592,
    bellTower.tip - 0.638,
    bellTower.tip - 0.536,
    v - z,
    v + z,
    shadow,
    false,
  );
}

function build(out, level) {
  simpleWalls(out, level);
  archFacade(out, level);
  frontRange(out, level);
  roofs(out, level);
  belfry(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
