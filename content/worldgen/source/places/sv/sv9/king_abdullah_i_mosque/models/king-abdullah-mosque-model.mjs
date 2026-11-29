import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_marble', roughness: 0.87 },
  tile: { slot: 'roof', graph: 'tile_mosaic', roughness: 0.79 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.78 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.68 },
};
const C = {
  wall: rgb('d0c9b8'),
  trim: rgb('e2dccc'),
  base: rgb('b8b4a6'),
  glass: rgb('565b57'),
  door: rgb('6c4c37'),
  light: rgb('93b2b3'),
  blue: rgb('55848f'),
  deep: rgb('396b80'),
  rim: rgb('d7e0d3'),
  bronze: rgb('797250'),
};
const y = (h) => site.grade + h;
const profile = (layers) => layers.map(([h, r]) => [y(h), r, r]);
const faceRing = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
const hallEave = 10.18;

function arcade(out, W, start, end, top, bays, d, depth) {
  const bay = (end - start) / bays,
    clear = bay * 0.65,
    v0 = -depth,
    v1 = 0.04;
  const q = (l, h, v) => W.P(l, y(h), v);
  const column = (a, b) => {
    if (d) fbox(out, 'wall', W, a, b, y(0.11), y(top), v0, v1, C.wall);
    else {
      quad4(out, 'wall', q(a, 0.11, v1), q(b, 0.11, v1), q(b, top, v1), q(a, top, v1), C.wall);
      quad4(out, 'wall', q(b, 0.11, v0), q(a, 0.11, v0), q(a, top, v0), q(b, top, v0), C.wall);
    }
  };
  for (let i = 0; i < bays; i++) {
    const mid = start + bay * (i + 0.5),
      left = mid - clear * 0.5,
      right = mid + clear * 0.5;
    const shoulder = top * 0.59,
      head = top * 0.84,
      k = clear * 0.169,
      reveal = d >= 2 ? 0.18 : 0.06;
    if (i === 0) column(start, left);
    column(right, i === bays - 1 ? end : left + bay);
    const points = [
      [left, shoulder],
      [left + k, head],
      [right - k, head],
      [right, shoulder],
    ];
    for (let j = 0; j < 3; j++) {
      const [[u, lo], [w, hi]] = points.slice(j, j + 2);
      quad4(out, 'wall', q(u, lo, v1), q(w, hi, v1), q(w, top, v1), q(u, top, v1), C.wall);
      if (d) {
        quad4(out, 'wall', q(w, hi, v0), q(u, lo, v0), q(u, top, v0), q(w, top, v0), C.wall);
        quad4(out, 'trim', q(u, lo, v0), q(w, hi, v0), q(w, hi, v1), q(u, lo, v1), C.trim);
      }
    }
    if (d >= 2) {
      fbox(
        out,
        'tile',
        W,
        left + reveal,
        right - reveal,
        y(top - 0.45),
        y(top - 0.22),
        v1 - 0.02,
        v1 + 0.046,
        C.blue,
      );
      const post = right + bay * 0.071;
      fbox(
        out,
        'trim',
        W,
        post - 0.08,
        post + 0.08,
        y(0.13),
        y(shoulder),
        v1 - 0.015,
        v1 + 0.043,
        C.trim,
      );
    }
  }
  fbox(out, 'trim', W, start, end, y(top - 0.03), y(top + 0.23), v0 - 0.13, v1 + 0.16, C.trim, {
    bottom: true,
  });
}

function roundTub(out, center, start, top, radius, d, main) {
  const n = main ? [14, 24, 38, 64][d] : [6, 12, 20, 28][d];
  const layers = main ? [5, 8, 12, 18][d] : [3, 5, 7, 10][d];
  const point = (theta, a, offset = 0) => {
    const r = radius * Math.cos(theta) + offset,
      h = start + (top - start) * Math.sin(theta);
    return [center[0] + r * Math.cos(a), y(h), center[1] + r * Math.sin(a)];
  };
  if (!d || !main) {
    const outline = Array.from({ length: layers + 1 }, (_, i) => {
      const t = (i * Math.PI) / (2 * layers);
      return [start + (top - start) * Math.sin(t), i === layers ? 0 : radius * Math.cos(t)];
    });
    lathe(out, 'tile', center, profile(outline), n, main ? C.blue : C.deep);
    return;
  }
  for (let j = 0; j < layers; j++) {
    const a = (Math.PI * j) / (2 * layers),
      b = (Math.PI * (j + 1)) / (2 * layers);
    const col = j < layers * 0.14 ? C.deep : j < layers * 0.38 ? C.blue : C.light;
    for (let i = 0; i < n; i++) {
      const t = (i * Math.PI * 2) / n,
        u = ((i + 1) * Math.PI * 2) / n;
      if (j === layers - 1) tri(out, 'tile', point(a, t), point(b, t), point(a, u), col);
      else quad4(out, 'tile', point(a, t), point(b, t), point(b, u), point(a, u), col);
    }
  }
  const rowCount = d === 1 ? 24 : d === 2 ? 38 : 48;
  for (const [mid, size] of [
    [0.17, 0.041],
    [0.385, 0.05],
  ]) {
    const step = (Math.PI * 2) / rowCount;
    for (let i = 0; i < rowCount; i++) {
      const a = step * i,
        b = a + step * 0.5,
        c = a + step;
      const stripe = (angle, first, next, last) => {
        const width = d === 1 ? 0.0049 : 0.0062,
          lift = 0.071;
        quad4(
          out,
          'trim',
          point(first - width, angle, lift),
          point(first + width, angle, lift),
          point(last + width, next, lift),
          point(last - width, next, lift),
          C.rim,
        );
      };
      for (const o of [-1, 1]) {
        stripe(a, mid, b, mid + size * o);
        stripe(b, mid + size * o, c, mid);
      }
    }
  }
}

function crescent(out, p, h, width, d) {
  const W = facade(p, site.axis);
  fbox(out, 'metal', W, -0.034, 0.034, y(h - 0.8), y(h - 0.13), -0.034, 0.034, C.bronze);
  const n = d >= 2 ? 13 : 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 1.48 + 0.76,
      b = ((i + 1) / n) * Math.PI * 1.48 + 0.76;
    const P = (angle, r, z) => W.P(Math.cos(angle) * r, y(h + Math.sin(angle) * r), z);
    const [k, l, m, o] = [
      P(a, width, 0.028),
      P(b, width, 0.028),
      P(b, width * 0.79, 0.028),
      P(a, width * 0.79, 0.028),
    ];
    quad4(out, 'metal', k, l, m, o, C.bronze);
    quad4(
      out,
      'metal',
      P(a, width * 0.79, -0.028),
      P(b, width * 0.79, -0.028),
      P(b, width, -0.028),
      P(a, width, -0.028),
      C.bronze,
    );
  }
}

function hall(out, d) {
  extrude(out, 'wall', site.hall, y(0.065), y(hallEave), C.wall, {
    topSlot: 'base',
    topColor: C.base,
  });
  const center = site.center,
    r = site.domeRadius,
    deck = 17.4;
  lathe(
    out,
    'wall',
    center,
    profile([
      [hallEave - 0.04, 22.45],
      [11.58, 22.34],
      [13.21, r + 0.68],
      [14.18, r + 0.26],
      [deck, r + 0.12],
    ]),
    [8, 16, 24, 32][d],
    C.wall,
    { rotation: Math.PI / 8 },
  );
  const turn = site.domeHeight;
  roundTub(out, center, deck, turn, r, d, true);
  if (!d) return;
  const [x, z] = center,
    n = [0, 24, 32, 48][d],
    R = r + 0.21;
  lathe(
    out,
    'tile',
    center,
    profile([
      [13.0, r + 0.85],
      [13.27, r + 0.8],
      [13.39, r + 0.68],
    ]),
    n,
    C.blue,
  );
  lathe(
    out,
    'trim',
    center,
    profile([
      [deck - 0.39, r + 0.155],
      [deck - 0.18, r + 0.228],
      [deck - 0.09, r + 0.15],
    ]),
    n,
    C.trim,
  );
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) * Math.PI * 2) / n,
      nx = Math.cos(t),
      nz = Math.sin(t);
    const W = facade([x + R * nx, z + R * nz], [nz, -nx]);
    const w = (R * Math.PI * 1.4) / n;
    opening(out, W, 0, y(14.23), w, 2.5, {
      glass: C.glass,
      frame: C.trim,
      frameWidth: d === 3 ? 0.064 : 0,
      sill: false,
      d: 0.035,
    });
  }
  for (const W of faceRing(site.hall)) {
    const front = W.normal[0] > 0.6 || W.normal[1] > 0.8;
    if (!front && d === 1) continue;
    const u = W.length * 0.5,
      w = front ? 3.98 : 1.3;
    opening(out, W, u, y(front ? 0.145 : 2.35), w, front ? 4.18 : 3.1, {
      head: 'flat',
      glassSlot: front ? 'wood' : 'glass',
      glass: front ? C.door : C.glass,
      d: 0.11,
      frame: C.trim,
      frameWidth: d >= 2 ? 0.19 : 0,
      frameDepth: 0.22,
      mullions: front ? 1 : 0,
      sill: false,
    });
    if (d >= 2) {
      if (front) {
        const [x, , z] = W.P(0, 0, 1.59);
        arcade(out, facade([x, z], W.along), u - 4.04, u + 4.04, 5.28, 1, d, 1.64);
      }
      for (const s of [W.length * 0.104, W.length * 0.896]) {
        const a = s - 1.01,
          b = s + 1.01;
        fbox(out, 'wall', W, a, b, y(0.19), y(6.71), 0.016, 0.66, C.wall);
        fbox(out, 'trim', W, a - 0.035, b + 0.035, y(6.69), y(8.42), -0.036, 1.04, C.trim);
        const p = (u, h, t) => W.P(u, y(h), t);
        quad4(
          out,
          'tile',
          p(a + 0.16, 1.64, 0.674),
          p(b - 0.16, 1.64, 0.674),
          p(b - 0.16, 6.2, 0.674),
          p(a + 0.16, 6.2, 0.674),
          C.blue,
        );
      }
    }
  }
  crescent(out, center, turn + 0.85, 0.35, d);
}

function tower(out, item, d) {
  const center = item.center,
    sides = d ? 8 : 6,
    tip = item.top,
    base = [
      [0.04, 2.12],
      [3.36, 2.11],
      [3.4, 1.65],
      [26.72, 1.27],
      [27.12, 1.41],
      [28.78, 2.28],
      [30.17, 2.42],
      [32.69, 2.4],
      [33.0, 1.46],
      [36.65, 0.99],
      [40.01, 0.6],
      [tip, 0],
    ];
  lathe(
    out,
    'wall',
    center,
    profile(d ? base : [base[0], base[3], base[6], base[7], base[8], base[10], base.at(-1)]),
    sides,
    C.wall,
    { rotation: Math.PI / 8 },
  );
  if (!d) return;
  const [x, z] = center;
  for (let j = 0; j < (d >= 2 ? 8 : 4); j++) {
    const a = (j * Math.PI * 2) / (d >= 2 ? 8 : 4),
      nx = Math.cos(a),
      nz = Math.sin(a);
    const W = facade([x + 1.13 * nx, z + 1.13 * nz], [nz, -nx]),
      b = 0.35;
    const p = (u, h, v) => W.P(u, y(h), v);
    const q = [
      p(-b, 26.79, 0.03),
      p(b, 26.79, 0.03),
      p(b, 29.15, 1.35),
      p(-b, 29.15, 1.35),
      p(-b, 32.23, 1.51),
      p(b, 32.23, 1.51),
      p(-b, 32.23, 1.03),
      p(b, 32.23, 1.03),
    ];
    quad4(out, 'trim', q[0], q[1], q[2], q[3], C.trim);
    quad4(out, 'trim', q[3], q[2], q[5], q[4], C.trim);
    quad4(out, 'wall', q[3], q[4], q[6], q[0], C.wall);
    quad4(out, 'wall', q[1], q[7], q[5], q[2], C.wall);
    const slot = facade([x + 2.35 * nx, z + 2.35 * nz], [nz, -nx]);
    opening(out, slot, 0.5, y(29.49), 0.51, 2.47, {
      glass: C.glass,
      frameWidth: 0,
      sill: false,
      d: 0.075,
    });
  }
}

function build(mesh, d) {
  const out = withFootprintCaps(mesh);
  extrude(out, 'base', site.outline, site.foundation, y(0.095), C.base);
  hall(out, d);
  for (const item of site.minarets) tower(out, item, d);
  const [a, b] = site.entrance,
    W = wallFace(a, b);
  arcade(out, W, 0, W.length, 7.84, 2, d, 3.48);
  fbox(out, 'wall', W, -15.0, 0, y(0.095), y(3.77), -3.4, 0.028, C.wall);
  fbox(out, 'wall', W, W.length, W.length + 11.4, y(0.095), y(3.77), -3.25, 0.034, C.wall);
  for (const cup of site.cupolas) {
    lathe(
      out,
      'wall',
      cup.center,
      profile([
        [0.09, cup.radius],
        [4.63, cup.radius],
        [4.82, cup.radius + 0.01],
      ]),
      [8, 12, 18, 24][d],
      C.wall,
    );
    roundTub(out, cup.center, 4.82, 7.71, cup.radius, d, false);
    if (d) crescent(out, cup.center, 8.39, 0.27, d);
  }
  for (const [a, b] of site.courtWalls) {
    const side = wallFace(a, b);
    if (side.length >= 4.35)
      arcade(out, side, 0, side.length, 4.56, Math.max(1, Math.round(side.length / 4.35)), d, 2.65);
    else if (d) fbox(out, 'wall', side, 0, side.length, y(0.105), y(4.79), -2.6, 0.04, C.wall);
    else
      quad4(
        out,
        'wall',
        side.P(0, y(0.105)),
        side.P(side.length, y(0.105)),
        side.P(side.length, y(4.79)),
        side.P(0, y(4.79)),
        C.wall,
      );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
