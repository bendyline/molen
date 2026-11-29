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
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.87 },
  red: { slot: 'roof', graph: 'metal_painted', roughness: 0.81 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.79 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.94 },
};
const C = {
  stone: rgb('c8b892'),
  ochre: rgb('b8a082'),
  trim: rgb('ded0a5'),
  roof: rgb('a18473'),
  red: rgb('955650'),
  bronze: rgb('a29062'),
  gold: rgb('c3a96e'),
  lime: rgb('e5d8b8'),
  glass: rgb('59645d'),
  dark: rgb('565449'),
  base: rgb('a69580'),
  floor: rgb('a38c78'),
};
const y = (h) => site.grade + h,
  profile = (p) => p.map(([h, r]) => [y(h), r, r]);
const xz = ([x, , z]) => [x, z];
const box = (out, slot, W, r, t, l, h, c) => fbox(out, slot, W, -r, r, y(l), y(h), -t, t, c);
const ring = (W, r, t) =>
  [
    [-r, t],
    [r, t],
    [r, -t],
    [-r, -t],
  ].map(([u, v]) => xz(W.P(u, 0, v)));
const edgeKey = (a, b) => [a.join(','), b.join(',')].sort().join('|');
const faces = (r, court = false) => {
  const clean = outwardRing(r);
  if (court) clean.reverse();
  return clean.map((p, i) => wallFace(p, clean[(i + 1) % clean.length]));
};

function arch(half, rise, count, depth) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const a = (i * Math.PI) / count,
      wave = Math.abs(Math.sin(a * 7)),
      ratio = 1 - depth * wave;
    return [-half * Math.cos(a) * ratio, rise * Math.sin(a) * ratio];
  });
}

function arcade(out, W, count, base, spring, top, relativeWidth, depth, d) {
  const L = W.length / count,
    h = L * relativeWidth;
  const shape = arch(h, (top - spring) * 0.871, [5, 8, 14, 28][d], d >= 2 ? 0.034 : 0);
  const post = (a, b) => {
    if (d) fbox(out, 'stone', W, a, b, y(base), y(top), -depth, 0, C.stone);
    else
      quad4(
        out,
        'stone',
        W.P(a, y(base)),
        W.P(b, y(base)),
        W.P(b, y(top)),
        W.P(a, y(top)),
        C.stone,
      );
  };
  post(0, L * 0.5 - h);
  for (let j = 0; j < count; j++) {
    const u = L * (j + 0.5);
    post(u + h, j === count - 1 ? W.length : u + L - h);
    const p = (du, h, z = 0) => W.P(u + du, y(h), z);
    for (let i = 1; i < shape.length; i++) {
      const [a, v] = shape[i - 1],
        [b, w] = shape[i],
        A = spring + v,
        B = spring + w;
      quad4(out, 'stone', p(a, A), p(b, B), p(b, top), p(a, top), C.stone);
      if (d) {
        quad4(out, 'base', p(a, A), p(a, A, -depth), p(b, B, -depth), p(b, B), C.ochre);
        quad4(
          out,
          'trim',
          p(a, A, 0.067),
          p(b, B, 0.067),
          p(b, B + 0.19, 0.089),
          p(a, A + 0.19, 0.089),
          C.trim,
        );
      }
    }
    if (d >= 2) {
      const c = u + h + 0.22;
      fbox(out, 'trim', W, c - 0.143, c + 0.143, y(base), y(spring + 0.08), -0.016, 0.187, C.trim);
      fbox(
        out,
        'trim',
        W,
        c - 0.31,
        c + 0.31,
        y(spring - 0.08),
        y(spring + 0.19),
        -0.007,
        0.251,
        C.lime,
      );
    }
  }
}

function trimBand(out, W, b, t, depth, d, color = C.trim) {
  if (W.length < 0.76) return;
  if (d === 1)
    quad4(
      out,
      'trim',
      W.P(0, y(b), depth),
      W.P(W.length, y(b), depth),
      W.P(W.length, y(t), depth),
      W.P(0, y(t), depth),
      color,
    );
  else fbox(out, 'trim', W, 0.014, W.length - 0.014, y(b), y(t), -0.07, depth, color);
}

function window(out, W, u, b, w, h, d, rich) {
  opening(out, W, u, y(b), w, h, {
    head: d >= 2 && rich ? 'round' : 'flat',
    glass: C.glass,
    frame: C.trim,
    frameWidth: d === 3 && rich ? 0.123 : 0,
    frameDepth: 0.135,
    d: 0.049,
    mullions: d === 3 && rich ? 2 : 0,
    transoms: d === 3 && rich ? 1 : 0,
    sill: false,
  });
  if (rich && d >= 2) {
    const extent = w * 0.65;
    fbox(out, 'trim', W, u - extent, u + extent, y(b - 0.147), y(b - 0.035), -0.014, 0.21, C.trim);
    if (d === 3)
      fbox(
        out,
        'trim',
        W,
        u - extent * 0.93,
        u + extent * 0.93,
        y(b + h + 0.08),
        y(b + h + 0.19),
        -0.012,
        0.188,
        C.lime,
      );
  }
}

function facadeBays(out, walls, d, court = false) {
  for (const W of walls) {
    if (W.length < 0.97) continue;
    trimBand(out, W, 0.24, 0.41, 0.07, d === 3 ? d : 1, C.base);
    trimBand(out, W, 4.1, 4.42, 0.17, d === 3 ? d : 1);
    trimBand(out, W, 15.62, 15.93, 0.241, d);
    if (d >= 2) {
      trimBand(out, W, 11.29, 11.51, 0.13, d === 3 ? d : 1);
      if (d === 3) trimBand(out, W, 15.28, 15.43, 0.211, d);
    }
    if (W.length < 2.17) continue;
    const n = Math.max(1, Math.round(W.length / (court ? 3.48 : d === 1 ? 4.69 : 3.76)));
    const s = W.length / n;
    for (let j = 0; j < n; j++) {
      const u = s * (j + 0.5),
        w = Math.min(s * (court ? 0.68 : 0.48), court ? 2.39 : 1.47);
      window(out, W, u, 1.43, w, 2.0, d, false);
      window(out, W, u, 6.16, w, court ? 3.38 : 3.14, d, court);
      if (d >= 2 || j % 2 === 0) window(out, W, u, 12.03, Math.min(w, 1.87), 2.48, d, false);
      if (d >= 2 && j > 0) {
        const l = s * j,
          k = court ? 0.142 : 0.127;
        fbox(out, 'trim', W, l - k, l + k, y(4.4), y(15.53), -0.03, 0.16, C.trim);
      }
    }
  }
}

function bulb(out, item, d, accent = true) {
  const { center, radius, top, bottom, tint } = item,
    delta = top - bottom;
  const red = tint === 'rose' || tint === 'small',
    color = red ? C.red : tint === 'gold' ? C.gold : C.bronze,
    slot = red ? 'red' : 'metal';
  const pts = [
    [0, 0.79],
    [0.06, 0.9],
    [0.21, 1.076],
    [0.36, 1.104],
    [0.51, 1.016],
    [0.66, 0.864],
    [0.78, 0.616],
    [0.89, 0.363],
    [0.96, 0.127],
    [1, 0],
  ];
  const shape =
    d >= 2
      ? pts
      : d === 1
        ? pts.filter((_, i) => i % 2 === 1 || i === 0)
        : [pts[0], pts[3], pts[6], pts.at(-1)];
  const n = [6, 9, 14, 24][d],
    r = radius * (tint === 'rose' ? 1.223 : 1);
  lathe(out, slot, center, profile(shape.map(([h, f]) => [bottom + h * delta, r * f])), n, color);
  if (!d || !accent) return;
  lathe(
    out,
    'metal',
    center,
    profile([
      [top - 0.29, r * 0.114],
      [top + 0.098, r * 0.105],
      [top + 0.17, r * 0.154],
      [top + 0.32, r * 0.086],
      [top + 0.58, r * 0.07],
      [top + 0.76, 0],
    ]),
    d >= 2 ? 8 : 5,
    C.gold,
  );
  if (d === 3 && tint === 'rose') {
    for (let i = 0; i < 8; i++) {
      const phi = (i * Math.PI) / 4,
        a = Math.cos(phi),
        b = Math.sin(phi),
        D = facade(center, [b, -a]);
      for (let j = 1; j < pts.length - 1; j++) {
        const [t, f] = pts[j - 1],
          [u, g] = pts[j],
          k = 0.022;
        quad4(
          out,
          'metal',
          D.P(-k, y(bottom + t * delta), r * f + 0.011),
          D.P(k, y(bottom + t * delta), r * f + 0.011),
          D.P(k, y(bottom + u * delta), r * g + 0.015),
          D.P(-k, y(bottom + u * delta), r * g + 0.015),
          C.gold,
        );
      }
    }
  }
}

function pavilion(out, p, d) {
  const W = facade(p.center, site.axis),
    r = p.radius,
    t = p.tint;
  if (t === 'rose') {
    const h = p.bottom,
      half = r * 1.66;
    box(out, 'stone', W, half, half, 15.92, h - 0.56, C.stone);
    if (d) box(out, 'trim', W, half + 0.22, half + 0.22, h - 0.66, h - 0.35, C.trim);
    if (d >= 2) box(out, 'trim', W, half + 0.077, half + 0.077, h - 0.31, h + 0.04, C.trim);
    if (d >= 2)
      for (const S of faces(ring(W, half, half))) {
        const u = S.length * 0.5;
        for (const v of d === 2 ? [0] : [-S.length * 0.265, 0, S.length * 0.265])
          window(out, S, u + v, h - 3.79, Math.min(0.86, S.length * 0.176), 2.73, d, true);
        if (d >= 2) trimBand(out, S, h - 0.47, h - 0.19, 0.18, d, C.lime);
      }
  } else if (t === 'bronze')
    lathe(
      out,
      'stone',
      p.center,
      profile([
        [15.79, r * 0.84],
        [p.bottom - 0.18, r * 0.79],
        [p.bottom, r * 0.88],
      ]),
      d >= 2 ? 10 : 6,
      C.stone,
    );
  else
    lathe(
      out,
      'trim',
      p.center,
      profile([
        [p.bottom - 0.47, r * 0.79],
        [p.bottom + 0.03, r * 0.9],
      ]),
      d >= 2 ? 8 : 5,
      C.trim,
    );
  const domeDetail = d === 1 ? 0 : d === 2 && t !== 'rose' ? 1 : d;
  bulb(out, p, domeDetail, t !== 'small');
}

function clockTower(out, d) {
  const dome = site.mainDome,
    c = dome.center,
    stages = [
      [15.91, 20.11, 4.5],
      [19.92, 24.17, 3.43],
      [23.95, 28.03, 3.17],
      [27.84, 31.97, 2.9],
      [31.87, 33.03, 2.23],
      [32.94, 35.09, 1.99],
      [35.01, 36.57, 1.46],
    ];
  if (d < 2) {
    lathe(
      out,
      'stone',
      c,
      profile([
        [15.91, 4.5],
        [20.11, 4.5],
        [24.17, 3.45],
        [31.97, 2.9],
        [35.09, 1.99],
        [36.57, 1.46],
      ]),
      6,
      C.ochre,
    );
    bulb(out, dome, d);
    return;
  }
  for (const [b, t, r] of stages) {
    const n = d >= 2 ? 16 : 8;
    lathe(
      out,
      'stone',
      c,
      profile([
        [b, r],
        [t - 0.29, r * 0.94],
        [t, r * 0.993],
      ]),
      n,
      C.ochre,
      { rotation: Math.PI / 8 },
    );
    if (d)
      lathe(
        out,
        'metal',
        c,
        profile([
          [t - 0.23, r * 1.019],
          [t - 0.13, r * 1.05],
          [t, r],
        ]),
        n,
        C.gold,
        { rotation: Math.PI / 8 },
      );
    if (d >= 2 && t - b > 1.93)
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) * Math.PI) / 4,
          x = Math.cos(a),
          z = Math.sin(a),
          R = r * 0.924;
        const S = facade([c[0] + R * x, c[1] + R * z], [z, -x]);
        window(
          out,
          S,
          0,
          b + 0.51 + r * 0.06,
          Math.min(0.68, r * 0.3),
          Math.max(1.11, (t - b) * 0.65),
          d,
          false,
        );
      }
  }
  bulb(out, dome, d, true);
  for (const p of site.cornerSupports) {
    extrude(out, 'stone', p.ring, y(18.56), y(p.top), C.ochre);
    const r = 0.424;
    lathe(
      out,
      'metal',
      p.center,
      profile([
        [p.top - 0.04, r],
        [p.top + 0.24, r * 0.98],
        [p.top + 0.77, 0.185],
        [p.top + 1.13, 0],
      ]),
      d === 3 ? 9 : 6,
      C.gold,
    );
  }
}

function gallery(out, d) {
  const W = wallFace(...site.gallery),
    w = W.length,
    depth = 10.44;
  fbox(out, 'base', W, 0, w, y(-0.08), y(0.32), -depth + 0.08, 0.16, C.floor);
  if (d) arcade(out, W, 14, 0.31, 2.32, 4.16, 0.375, 0.81, d === 1 ? 0 : 1);
  else fbox(out, 'base', W, 0, w, y(0.315), y(4.12), -1.02, -0.028, C.base);
  fbox(out, 'base', W, 0, w, y(3.81), y(4.23), -depth + 0.02, 0.1, C.floor);
  arcade(out, W, 7, 4.22, 9.13, 13.06, 0.445, 1.2, d);
  fbox(out, 'stone', W, 0, w, y(12.98), y(16.03), -depth + 0.016, 0.045, C.stone);
  if (d) {
    trimBand(out, W, 13.02, 13.27, 0.35, d, C.lime);
    trimBand(out, W, 15.65, 16.09, 0.41, d);
    for (let j = 0; j < 21; j++) {
      const p = ((j + 0.5) * w) / 21;
      window(out, W, p, 13.48, Math.min(1.8, w / 31), 1.62, d, false);
    }
    const balusters = d === 3 ? 92 : d === 2 ? 38 : 0;
    for (let i = 0; i < balusters; i++) {
      const u = ((i + 0.5) * w) / balusters;
      fbox(out, 'trim', W, u - 0.075, u + 0.075, y(4.25), y(4.74), 0.04, 0.19, C.trim);
    }
    trimBand(out, W, 4.74, 4.86, 0.22, d);
    for (let i = 0; i < 5; i++)
      fbox(
        out,
        'base',
        W,
        w * 0.392,
        w * 0.608,
        y(-0.08),
        y(0.071 + i * 0.054),
        -0.03,
        0.91 - i * 0.174,
        C.base,
      );
  }
}

function centralPediment(out, d) {
  const { ring: r, height } = site.panels.find((p) => p.way === 365961721),
    c = site.gallery;
  extrude(out, 'stone', r, y(15.87), y(18.61), C.stone, { topSlot: 'roof', topColor: C.red });
  const W = wallFace(...c),
    m = W.length * 0.5,
    w = 5.57,
    n = [4, 7, 12, 20][d];
  const P = (t, z) => W.P(m - w * Math.cos(t), y(18.56 + (height - 18.56) * Math.sin(t)), z);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    tri(out, 'stone', W.P(m, y(18.44), 0.031), P(b, 0.031), P(a, 0.031), C.stone);
    quad4(out, 'red', P(b, 0.14), P(b, -6.12), P(a, -6.12), P(a, 0.14), C.red);
  }
  if (d) for (let i = -1; i <= 1; i++) window(out, W, m + 3.06 * i, 16.32, 1.59, 1.74, d, true);
}

function galleryTowers(out, d) {
  for (const p of site.panels.filter((p) => p.way === 364160197 || p.way === 365961732)) {
    extrude(out, 'stone', p.ring, y(12.97), y(p.height), C.stone, {
      topSlot: 'roof',
      topColor: C.roof,
    });
    if (d)
      for (const W of faces(p.ring)) {
        if (W.length < 2.2) continue;
        trimBand(out, W, p.height - 0.45, p.height - 0.16, 0.23, d, C.lime);
        const n = Math.max(1, Math.round(W.length / 3.02));
        for (let j = 0; j < n; j++)
          window(
            out,
            W,
            (W.length * (j + 0.5)) / n,
            16.68,
            Math.min(1.24, W.length / (2 * n)),
            2.03,
            d,
            d === 3,
          );
      }
  }
}

function build(mesh, d) {
  const out = withFootprintCaps(mesh);
  for (const p of site.lower)
    extrude(out, 'stone', p.ring, site.foundation, y(16), C.stone, {
      holes: p.holes,
      topSlot: 'roof',
      topColor: C.roof,
    });
  gallery(out, d);
  galleryTowers(out, d);
  centralPediment(out, d);
  clockTower(out, d);
  for (const p of site.domes)
    if (d >= 2 || p.tint === 'rose' || (p.tint === 'bronze' && p.top > 25)) pavilion(out, p, d);
  if (d) {
    // Dress the original perimeter and the real mapped inner courts.
    const openEdges = new Set(
      site.outline.slice(57, 64).map((p, i) => edgeKey(p, site.outline[58 + i])),
    );
    const rim = outwardRing(site.outline);
    const solid = rim
      .map((a, i) => [a, rim[(i + 1) % rim.length]])
      .filter(([a, b]) => !openEdges.has(edgeKey(a, b)))
      .map(([a, b]) => wallFace(a, b));
    facadeBays(out, solid, d);
    for (const court of site.courts) facadeBays(out, faces(court, true), d, true);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
