import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.79 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
};
const C = {
  wall: rgb('cdb995'),
  trim: rgb('dac9a8'),
  base: rgb('a8a090'),
  dark: rgb('a29a87'),
  roof: rgb('687e70'),
  ridge: rgb('7d8978'),
  glass: rgb('616764'),
  glass2: rgb('565e5d'),
  door: rgb('645143'),
};
const y = (h) => site.grade + h;
const F = facade(site.origin, site.axis);
const xz = ([x, , z]) => [x, z];
const proj = ([x, z]) => [
  site.axis[0] * x + site.axis[1] * z,
  site.cross[0] * x + site.cross[1] * z,
];
const frontFace = (W) => W.normal[0] * site.cross[0] + W.normal[1] * site.cross[1] < -0.94;
const faces = (ring, court = false) => {
  const r = outwardRing(ring);
  if (court) r.reverse();
  return r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
};

function hip(out, l, r, a, b, eave, rise, d) {
  const side = Math.min((r - l) * 0.29, (b - a) * 0.24),
    near = a + 0.48 * (b - a),
    far = a + 0.52 * (b - a);
  const outer = [
      [l, b],
      [r, b],
      [r, a],
      [l, a],
    ],
    inner = [
      [l + side, far],
      [r - side, far],
      [r - side, near],
      [l + side, near],
    ];
  const A = outer.map(([u, v]) => F.P(u, y(eave), v)),
    B = inner.map(([u, v]) => F.P(u, y(eave + rise), v));
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'roof', A[i], A[j], B[j], B[i], C.roof);
    if (d)
      quad4(
        out,
        'roof',
        A[i],
        F.P(outer[i][0], y(eave - 0.17), outer[i][1]),
        F.P(outer[j][0], y(eave - 0.17), outer[j][1]),
        A[j],
        C.ridge,
      );
  }
  quad4(out, 'roof', ...B, C.ridge);
}
function band(out, W, h0, h1, z, d, color = C.trim, slot = 'ashlar') {
  if (W.length < 0.56) return;
  if (d === 1)
    quad4(
      out,
      slot,
      W.P(0, y(h0), z),
      W.P(W.length, y(h0), z),
      W.P(W.length, y(h1), z),
      W.P(0, y(h1), z),
      color,
    );
  else fbox(out, slot, W, 0.01, W.length - 0.01, y(h0), y(h1), -0.02, z, color);
}
function window(
  out,
  W,
  u,
  b,
  w,
  h,
  d,
  { balcony = false, door = false, front = false, arched = false } = {},
) {
  opening(out, W, u, y(b), w, h, {
    head: arched ? 'round' : 'flat',
    glassSlot: door ? 'wood' : 'glass',
    frameSlot: 'ashlar',
    glass: door ? C.door : Math.round(u) % 2 ? C.glass : C.glass2,
    frame: C.trim,
    d: 0.044,
    frameWidth: d === 3 || (d === 2 && front) ? 0.126 : 0,
    frameDepth: 0.174,
    mullions: d >= 2 && front ? 1 : 0,
    transoms: d === 3 ? 2 : 0,
    sill: d >= 2 && front && !door,
  });
  if (balcony && d >= 2)
    fbox(
      out,
      'ashlar',
      W,
      u - w * 0.69,
      u + w * 0.69,
      y(b - 0.22),
      y(b - 0.03),
      -0.03,
      0.31,
      C.trim,
    );
}
function pediment(out, W, h, rise, d) {
  const q = (u, b, v) => W.P(u, y(b), v),
    a = 0.02,
    b = W.length - 0.02,
    mid = (a + b) * 0.5;
  tri(out, 'wall', q(a, h, 0.11), q(b, h, 0.11), q(mid, h + rise, 0.11), C.wall);
  for (const [u, low, v, high] of [
    [a, h, mid, h + rise],
    [mid, h + rise, b, h],
  ]) {
    quad4(
      out,
      'ashlar',
      q(u, low - 0.15, 0.16),
      q(v, high - 0.15, 0.16),
      q(v, high + 0.09, 0.17),
      q(u, low + 0.09, 0.17),
      C.trim,
    );
    quad4(
      out,
      'roof',
      q(u, low + 0.07, 0.17),
      q(u, low + 0.07, -0.93),
      q(v, high + 0.07, -0.93),
      q(v, high + 0.07, 0.17),
      C.roof,
    );
  }
  if (d) band(out, W, h - 0.38, h - 0.11, 0.18, d);
}
function walls(out, W, d, court = false) {
  const front = frontFace(W) && !court;
  if (W.length < 0.76) return;
  band(out, W, 0.08, 6.53, 0.027, d, C.base, 'base');
  for (const [lo, hi, depth] of [
    [0.34, 0.7, 0.096],
    [6.04, 6.29, 0.158],
    [6.52, 6.77, 0.221],
    [12.43, 12.63, 0.126],
    [20.71, 21.08, 0.238],
    [21.25, 21.71, 0.311],
  ])
    if (d >= 2 || lo === 6.52 || lo === 21.25) band(out, W, lo, hi, depth, d);
  if (W.length < 2.51) return;
  const bays = Math.max(1, Math.round(W.length / (front ? 4.1 : court ? 4.97 : 4.25))),
    step = W.length / bays;
  for (let i = 0; i < bays; i++) {
    const u = step * (i + 0.5),
      central = i === Math.floor(bays / 2);
    const opts = { front, door: front && central && W.length < 19 && W.length > 14 };
    window(
      out,
      W,
      u,
      opts.door ? 0.28 : 1.64,
      Math.min(1.43, step * 0.43),
      opts.door ? 4.13 : 2.84,
      d,
      opts,
    );
    window(out, W, u, 8.26, Math.min(1.67, step * 0.43), 3.97, d, {
      front,
      balcony: true,
      arched: front && W.length < 20,
    });
    if (d >= 2 || front || i % 2 === 0)
      window(out, W, u, 15.41, Math.min(1.48, step * 0.38), 2.93, d, { front });
    if (d >= 2 && front && i > 0) {
      const post = step * i;
      fbox(out, 'ashlar', W, post - 0.179, post + 0.179, y(7.42), y(20.75), -0.044, 0.148, C.trim);
      fbox(out, 'ashlar', W, post - 0.276, post + 0.276, y(20.19), y(20.54), -0.021, 0.233, C.trim);
    }
  }
  const [u, v] = proj(xz(W.P(W.length * 0.5, 0)));
  if (front && v < -25 && Math.abs(u - 6.46) > 20 && W.length > 15.2 && W.length < 19.2)
    pediment(out, W, site.bodyTop - 0.1, 1.84, d);
}

function entrance(out, d) {
  const [a, b] = [site.outline[12], site.outline[8]],
    W = wallFace(a, b),
    step = W.length / 5;
  const h = 6.93;
  const arc = (side, count, top, openRatio, depth) =>
    openArcade(out, side, {
      count,
      bottom: y(0.18),
      top: y(top),
      spring: y(count === 5 ? 3.27 : 3.58),
      depth,
      slot: 'base',
      color: C.base,
      steps: [3, 5, 8, 12][d],
      openRatio,
      shallow: d === 0,
    });
  arc(W, 5, h, 0.332, 0.88);
  for (const s of [wallFace(b, site.outline[4]), wallFace(site.outline[16], a)])
    arc(s, 1, h, 0.355, 0.99);
  extrude(out, 'base', site.entryBase, site.foundation, y(0.087), C.base);
  extrude(out, 'ashlar', site.entryBase, y(h - 0.05), y(h + 0.39), C.trim);
  if (!d) return;
  for (let i = 0; i < 5; i++) {
    const u = step * (i + 0.5);
    window(out, facade(xz(W.P(0, 0, -5.44)), W.along), u, 0.21, step * 0.57, 3.82, d, {
      door: true,
      arched: true,
      front: true,
    });
    fbox(out, 'ashlar', W, u - 0.29, u + 0.29, y(4.54), y(4.86), -0.02, 0.253, C.trim);
    const left = step * i;
    fbox(out, 'base', W, left - 0.18, left + 0.18, y(0.18), y(4.48), -0.045, 0.198, C.dark);
  }
  band(out, W, h + 0.14, h + 0.4, 0.21, d);
  for (let i = 0; i < 3; i++)
    fbox(
      out,
      'base',
      W,
      1.47,
      W.length - 1.47,
      y(-0.07),
      y(0.07 + i * 0.144),
      -0.044,
      0.91 - i * 0.25,
      C.base,
    );
  if (d >= 2) {
    const posts = 26;
    for (let i = 0; i < posts; i++) {
      const u = 0.32 + ((W.length - 0.64) * i) / (posts - 1);
      fbox(out, 'ashlar', W, u - 0.066, u + 0.066, y(h + 0.38), y(h + 1.11), -0.16, 0.15, C.trim);
    }
    band(out, W, h + 1.08, h + 1.25, 0.209, d);
  }
}

function attic(out, d) {
  const top = site.atticTop;
  const central = facade(site.front, site.axis),
    front = wallFace(site.tower[4], site.tower[6]);
  extrude(out, 'wall', site.tower, y(site.bodyTop - 0.091), y(top), C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  hip(out, -3.38, 16.31, -23.12, 6.01, top - 0.06, 4.03, d);
  if (!d) return;
  for (const W of faces(site.tower)) {
    band(out, W, top - 0.48, top - 0.14, 0.252, d);
    if (W.length < 3.6) continue;
    const count = Math.max(1, Math.round(W.length / 4.08)),
      step = W.length / count;
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) * step;
      fbox(
        out,
        'ashlar',
        W,
        u - step * 0.43,
        u + step * 0.43,
        y(top - 4.48),
        y(top - 1.19),
        -0.032,
        0.11,
        C.trim,
      );
      window(out, W, u, top - 3.77, Math.min(1.3, step * 0.3), 1.75, d);
    }
  }
  const W = front;
  for (const u of [1.04, 5.31, 9.96, 14.37, 18.9]) {
    fbox(out, 'ashlar', W, u - 0.358, u + 0.358, y(7.3), y(20.67), -0.03, 0.42, C.trim);
    fbox(out, 'ashlar', W, u - 0.48, u + 0.48, y(19.96), y(20.6), -0.03, 0.51, C.trim);
    if (d >= 2) fbox(out, 'ashlar', W, u - 0.423, u + 0.423, y(7.31), y(7.67), -0.04, 0.49, C.trim);
  }
  for (const u of [-0.77, 0.77])
    fbox(
      out,
      'roof',
      central,
      u - 0.04,
      u + 0.04,
      y(top + 2.68),
      y(top + 5.51),
      13.5,
      13.58,
      C.ridge,
    );
}

function build(mesh, d) {
  const out = withFootprintCaps(mesh),
    h = site.bodyTop;
  extrude(out, 'wall', site.main, site.foundation, y(h), C.wall, {
    holes: site.courts,
    topSlot: 'roof',
    topColor: C.roof,
  });
  entrance(out, d);
  attic(out, d);
  hip(out, -43.64, -3.65, -18.75, 2.71, h - 0.013, 2.64, d);
  hip(out, 16.5, 58.35, -19.28, 2.91, h - 0.015, 2.47, d);
  hip(out, 43.12, 59.5, 3.14, 56.74, h - 0.021, 2.71, d);
  hip(out, -6.91, 18.27, 8.1, 55.16, h - 0.017, 2.09, d);
  if (!d) return;
  for (const W of faces(site.main)) walls(out, W, d);
  for (const court of site.courts) for (const W of faces(court, true)) walls(out, W, d, true);
  if (d >= 2)
    for (const u of [-41, -34, -25, -18, -11, 20, 27, 35, 43, 50, 56]) {
      const roof = facade(xz(F.P(u, 0, -7.79)), site.axis);
      fbox(out, 'wall', roof, -0.69, 0.69, y(23.12), y(25.06), -0.52, 0.52, C.wall);
      fbox(out, 'ashlar', roof, -0.76, 0.76, y(24.77), y(25.18), -0.59, 0.59, C.trim);
    }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
