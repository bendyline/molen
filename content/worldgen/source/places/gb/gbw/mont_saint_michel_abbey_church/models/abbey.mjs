import {
  facade,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './abbey-fit.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_granite', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_granite', roughness: 0.91 },
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.94 },
  window: { slot: 'trim', graph: 'window_punched', roughness: 0.87 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.92 },
  copper: { slot: 'trim', graph: 'metal_copper', roughness: 0.85 },
  gilt: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.72 },
};
const { east, south } = site;
const W = (x, z) => east.map((a, i) => a * x + south[i] * z);
const P = (x, y, z) => {
  const p = W(x, z);
  return [p[0], y, p[1]];
};
const X = facade(W(0, 0), east);
const B = (out, mat, x, X2, y, Y, z, Z, c) =>
  fbox(out, mat, X, x, X2, y, Y, z, Z, c, { bottom: true });
const Q = (out, mat, a, b, c, d, tone) => quad4(out, mat, P(...a), P(...b), P(...c), P(...d), tone);
const T = (out, mat, a, b, c, tone) => tri(out, mat, P(...a), P(...b), P(...c), tone);
const plate = (out, mat, f, a, b, y, h, d, c) =>
  quad4(out, mat, f.P(a, y, d), f.P(b, y, d), f.P(b, h, d), f.P(a, h, d), c);
const F = (x, z, sign) =>
  facade(
    W(x, z),
    south.map((t) => t * sign),
  );
const gray = rgb('b7ab95'),
  pale = rgb('c3b69e'),
  stone = rgb('a29b8a'),
  darkStone = rgb('918a7b');
const slate = rgb('6b7479'),
  lighter = rgb('81878b'),
  glass = rgb('57686d'),
  wood = rgb('6a5d45'),
  gold = rgb('c2a04e'),
  copper = rgb('718078');
const tint = (v, s) => v.map((a) => a * s);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const variants = [
  { detail: 0, arch: 3, roof: 1, arcade: 0 },
  { detail: 1, arch: 5, roof: 3, arcade: 1 },
  { detail: 2, arch: 7, roof: 6, arcade: 2 },
  { detail: 3, arch: 11, roof: 11, arcade: 3 },
];
const center = -2.76;
const smoothRing = [
  [-33.16, -12.18],
  [-33.08, 6.35],
  [-8.7, 6.03],
  [-8.9, 10.0],
  [-9.54, 19.27],
  [1.75, 19.24],
  [3.1, 14.0],
  [7.85, 11.8],
  [16.1, 11.35],
  [20.88, 9.38],
  [25.3, 5.36],
  [28.84, 0.02],
  [30.52, -4.95],
  [28.57, -9.14],
  [24.6, -12.48],
  [18.42, -14.36],
  [13.9, -15.25],
  [1.0, -15.42],
  [-0.7, -21.85],
  [-10.71, -21.91],
  [-10.58, -12.17],
];
const choirRing = [
  [-0.4, -9.42],
  [-0.4, 4.13],
  [8.9, 4.4],
  [14.0, 4.18],
  [18.56, 2.9],
  [21.1, 0.1],
  [21.8, -3.27],
  [19.9, -6.05],
  [16.4, -8.42],
  [12.42, -9.8],
  [6.5, -9.62],
];

function ribbedRoof(out, a, b, c, d, n, mat, tone, seed = 0) {
  for (let i = 0; i < n; i++) {
    const A = mix(a, d, i / n),
      B = mix(b, c, i / n),
      C = mix(b, c, (i + 1) / n),
      D = mix(a, d, (i + 1) / n);
    const seg = n >= 9 ? Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[2] - A[2]) / 0.67)) : 1;
    for (let j = 0; j < seg; j++) {
      const l = j / seg,
        r = (j + 1) / seg,
        shade = 0.941 + (0.118 * ((i * 131 + j * 269 + seed * 67) % 421)) / 420;
      Q(out, mat, mix(A, B, l), mix(A, B, r), mix(D, C, r), mix(D, C, l), tint(tone, shade));
    }
  }
}

function panelWall(out, f, a, b, y, Y, windows, p, tone = gray) {
  const full = (u, U, h, H) => {
    if (U - u > 1e-4 && H - h > 1e-4) plate(out, 'wall', f, u, U, h, H, 0, tone);
  };
  if (
    p.detail === 0 ||
    (p.detail === 1 && windows.every((window) => (window.depth ?? 0.35) <= 0.55))
  ) {
    full(a, b, y, Y);
    const marks =
      p.detail === 0 && windows.length > 3
        ? windows.filter((_, index) => index % 2 === 0)
        : windows;
    for (const { u, base, w, height, mat = 'window' } of marks) {
      const c = mat === 'window' ? glass : wood;
      plate(out, mat, f, u - w * 0.46, u + w * 0.46, base, base + height - w * 0.45, 0.019, c);
      if (p.detail)
        tri(
          out,
          mat,
          f.P(u - w * 0.46, base + height - w * 0.45, 0.019),
          f.P(u + w * 0.46, base + height - w * 0.45, 0.019),
          f.P(u, base + height, 0.019),
          c,
        );
    }
    return;
  }
  let last = a;
  for (const { u, base, w, height, style = 'round', depth = 0.35, mat = 'window' } of windows) {
    const l = u - w / 2,
      r = u + w / 2;
    const c = mat === 'window' ? glass : wood;
    const spring = base + height - (style === 'point' ? 0.75 : 0.5) * w;
    const arc =
      style === 'point'
        ? pointedArch(w / 2, height + base - spring, p.arch)
        : roundArch(w / 2, p.arch);
    const top = arc.map(([x, y]) => [x + u, y + spring]);
    full(last, l, y, Y);
    full(l, r, y, base);
    plate(out, mat, f, l, r, base, spring, -depth, c);
    quad4(
      out,
      'trim',
      f.P(l, base, 0),
      f.P(l, spring, 0),
      f.P(l, spring, -depth),
      f.P(l, base, -depth),
      pale,
    );
    quad4(
      out,
      'trim',
      f.P(r, base, -depth),
      f.P(r, spring, -depth),
      f.P(r, spring, 0),
      f.P(r, base, 0),
      pale,
    );
    quad4(
      out,
      'trim',
      f.P(l, base, 0),
      f.P(l, base, -depth),
      f.P(r, base, -depth),
      f.P(r, base, 0),
      darkStone,
    );
    for (let i = 1; i < top.length; i++) {
      const [v, t] = top[i - 1],
        [V, H] = top[i];
      tri(out, mat, f.P(u, spring, -depth), f.P(V, H, -depth), f.P(v, t, -depth), c);
      quad4(out, 'wall', f.P(v, t, 0), f.P(V, H, 0), f.P(V, Y), f.P(v, Y), tone);
      quad4(out, 'trim', f.P(V, H, 0), f.P(v, t, 0), f.P(v, t, -depth), f.P(V, H, -depth), pale);
      if (p.detail > 1) {
        const edge = 0.24;
        quad4(
          out,
          'trim',
          f.P(v, t, 0.028),
          f.P(V, H, 0.028),
          f.P(V + ((V - u) * edge) / w, H + 0.23, 0.028),
          f.P(v + ((v - u) * edge) / w, t + 0.23, 0.028),
          pale,
        );
      }
    }
    if (p.detail) {
      plate(out, 'trim', f, l - 0.19, l, base, spring, 0.047, pale);
      plate(out, 'trim', f, r, r + 0.19, base, spring, 0.047, pale);
      if (mat === 'window') {
        plate(
          out,
          'trim',
          f,
          u - 0.06,
          u + 0.06,
          base,
          spring + height * 0.17,
          -depth + 0.065,
          darkStone,
        );
        if (p.detail > 1)
          for (const h of [base + height * 0.32, base + height * 0.61])
            plate(out, 'trim', f, l, r, h, h + 0.11, -depth + 0.056, pale);
      }
    }
    last = r;
  }
  full(last, b, y, Y);
}

function cornice(out, f, a, b, y, p) {
  plate(out, 'trim', f, a, b, y, y + 0.34, 0.13, pale);
  if (!p.arcade) return;
  const n = Math.max(1, Math.round((b - a) / (p.arcade > 1 ? 0.84 : 1.67)));
  const step = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const u = a + step * i,
      w = step * 0.58;
    plate(out, 'trim', f, u + 0.15, u + 0.15 + w, y + 0.4, y + 1.12, 0.07, darkStone);
    plate(out, 'trim', f, u + 0.05, u + 0.13, y + 0.32, y + 1.36, 0.15, pale);
    if (p.arcade > 1)
      tri(
        out,
        'trim',
        f.P(u + 0.15, y + 1.12, 0.07),
        f.P(u + 0.15 + w, y + 1.12, 0.07),
        f.P(u + 0.15 + w / 2, y + 1.36, 0.07),
        darkStone,
      );
  }
}

function verticalRing(out, ring, low, top, mat, tone) {
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const aY = typeof low === 'number' ? low : low(a);
    const bY = typeof low === 'number' ? low : low(b);
    Q(out, mat, [a[0], aY, a[1]], [b[0], bY, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], tone);
  }
}

function foundations(out, p) {
  // Continue the masonry below the measured ground along the south transept and choir.
  const edge = ([x]) => Math.max(-16.4, Math.min(-1.25, -8.6 - 0.31 * (x + 10)));
  verticalRing(out, smoothRing, edge, 0.48, 'footing', stone);
  if (p.detail)
    verticalRing(
      out,
      smoothRing.map(([a, b]) => [a * 1.004, b * 1.004]),
      0.49,
      0.83,
      'trim',
      pale,
    );
}

function nave(out, p) {
  const min = -33.12,
    max = -7.09,
    near = 6.24,
    far = -12.12;
  const [westProfile, eastProfile] = site.westNave.occupiedProfiles;
  const middle = ([a, b]) => (a + b) / 2;
  const ridgeTurn = middle(eastProfile.clerestory) - middle(westProfile.clerestory);
  const aisleTurn = middle(eastProfile.aisle) - middle(westProfile.aisle);
  const sections = [
    { x: min, ridge: center, aisle: 0 },
    { x: westProfile.x, ridge: center, aisle: 0 },
    { x: eastProfile.x, ridge: center + ridgeTurn, aisle: aisleTurn },
    { x: max, ridge: center, aisle: 0 },
  ];
  for (const s of [-1, 1]) {
    const z = s === 1 ? near : far,
      z2 = center + s * 5.24;
    const facadeFrame = facade(
      W(0, z),
      east.map((v) => s * v),
    );
    const inside = facade(
      W(0, z2),
      east.map((v) => s * v),
    );
    const segments = [-27.83, -22.65, -17.41, -12.08];
    const windowAt = s === 1 ? [-27.38, -20.17, -15.36] : segments;
    const x0 = s === 1 ? min : -max,
      x1 = s === 1 ? max : -min;
    const slots = windowAt
      .map((u) => ({ u: s * u, base: 3.26, w: p.detail ? 1.86 : 1.67, height: 5.22 }))
      .sort((a, b) => a.u - b.u);
    panelWall(out, facadeFrame, x0, x1, 0.46, 11.75, slots, p);
    const high = segments
      .map((u) => ({ u: s * u, base: 14.36, w: 1.37, height: 4.2 }))
      .sort((a, b) => a.u - b.u);
    panelWall(out, inside, x0, x1, 11.48, 21.66, high, p);
    cornice(out, facadeFrame, x0, x1, 10.91, p);
    cornice(out, inside, x0, x1, 20.66, p);
    for (let i = 1; i < sections.length; i++) {
      const left = sections[i - 1];
      const right = sections[i];
      const side = (section) => [section.x, 11.72, z + s * 0.18 + section.aisle * 0.18];
      const aisleRoof = (section) => [section.x, 14.04, z2 + section.aisle * 0.34 - s * 0.19];
      const highEave = (section) => [section.x, 21.64, z2 + s * 0.23];
      const ridge = (section) => [section.x, 28.83, section.ridge];
      const roofPanels = (eave, high, seed) => {
        const a = eave(left),
          b = eave(right),
          c = high(right),
          d = high(left);
        ribbedRoof(out, ...(s === 1 ? [a, b, c, d] : [b, a, d, c]), p.roof, 'roof', slate, seed);
      };
      roofPanels(side, aisleRoof, 7 + s);
      roofPanels(highEave, ridge, 9 + s);
    }
    if (p.detail)
      for (const x of [-30.04, -24.43, -18.23, -12.88]) {
        if (s === 1 && x < -27) continue;
        B(
          out,
          'trim',
          x - 0.41,
          x + 0.47,
          0.41,
          10.06,
          Math.min(z, z + s * 0.9),
          Math.max(z, z + s * 0.9),
          pale,
        );
        B(
          out,
          'trim',
          x - 0.36,
          x + 0.37,
          14.18,
          20.66,
          Math.min(z2, z2 + s * 0.28),
          Math.max(z2, z2 + s * 0.28),
          pale,
        );
      }
  }
  const west = F(-33.2, center, 1);
  panelWall(
    out,
    west,
    -9.29,
    9.26,
    0.4,
    12.04,
    [
      { u: -6.62, base: 0.5, w: 1.77, height: 4.72, mat: 'timber' },
      { u: 0, base: 0.5, w: 3.4, height: 7.8, mat: 'timber', depth: 0.59 },
      { u: 6.52, base: 0.5, w: 1.77, height: 4.58, mat: 'timber' },
    ],
    p,
    pale,
  );
  panelWall(
    out,
    west,
    -5.31,
    5.31,
    12.04,
    23.4,
    [{ u: 0, base: 14.35, w: 2.06, height: 5.02, depth: 0.49 }],
    p,
    pale,
  );
  const A = [-33.21, 23.38, center - 5.53],
    C = [-33.21, 23.38, center + 5.53];
  T(out, 'trim', A, C, [-33.21, 28.25, center], pale);
  T(
    out,
    'wall',
    [-33.2, 12.02, center - 9.26],
    [-33.2, 12.02, center - 5.31],
    [-33.2, 16.74, center - 5.31],
    pale,
  );
  T(
    out,
    'wall',
    [-33.2, 12.02, center + 5.31],
    [-33.2, 12.02, center + 9.26],
    [-33.2, 16.74, center + 5.31],
    pale,
  );
  for (const y of [11.83, 22.99])
    plate(out, 'trim', west, y > 20 ? -5.55 : -9.4, y > 20 ? 5.55 : 9.4, y, y + 0.55, 0.38, pale);
  if (p.detail) {
    for (const [a, h] of [
      [-8.41, 11.65],
      [-4.1, 22.72],
      [4.1, 22.72],
      [8.41, 11.65],
    ]) {
      fbox(out, 'trim', west, a - 0.54, a + 0.54, 0.48, h, 0.035, 0.51, gray);
      fbox(out, 'trim', west, a - 0.73, a + 0.73, 0.46, 1.1, 0.044, 0.67, pale);
      fbox(out, 'trim', west, a - 0.75, a + 0.75, h - 0.38, h, 0.047, 0.58, pale);
    }
    for (const a of [-2.52, 2.52])
      fbox(out, 'trim', west, a - 0.37, a + 0.37, 1.02, 10.87, 0.15, 0.55, gray);
  }
  if (p.detail > 1) {
    for (const [a, b, h] of [
      [-11.96, -8.58, 8.57],
      [-8.6, -5.23, 8.42],
    ]) {
      const southFace = facade(W(-21.4, 6.24), east);
      fbox(out, 'trim', southFace, a + 18.86, b + 18.86, 0.47, h, 0.044, 0.27, pale);
    }
  }
}

function transepts(out, p) {
  for (const s of [-1, 1]) {
    const [x, X2, z] = s === 1 ? [-9.55, 2.07, 19.18] : [-10.59, -0.58, -21.87];
    const top = 19.92,
      peak = 27.32,
      mid = (x + X2) * 0.5,
      d = center + s * 5.05;
    const end = facade(
      W(mid, z),
      east.map((v) => v * s),
    );
    const w = (X2 - x) * 0.5;
    panelWall(
      out,
      end,
      -w,
      w,
      0.51,
      top,
      [{ u: 0, w: 2.75, base: 8.4, height: 8.77, style: 'point', depth: 0.64 }],
      p,
    );
    const A = [x, top, z],
      B2 = [X2, top, z],
      R = [mid, peak, z];
    T(out, 'wall', ...(s === 1 ? [A, B2, R] : [B2, A, R]), gray);
    const left = [x, top, d],
      right = [X2, top, d],
      ridge = [mid, peak, d];
    ribbedRoof(
      out,
      ...(s === 1 ? [left, A, R, ridge] : [A, left, ridge, R]),
      p.roof,
      'roof',
      slate,
      17,
    );
    ribbedRoof(
      out,
      ...(s === 1 ? [B2, right, ridge, R] : [right, B2, R, ridge]),
      p.roof,
      'roof',
      slate,
      18,
    );
    const west = s === 1 ? wallFace(W(x, d), W(x, z)) : wallFace(W(x, z), W(x, d));
    const eastWall = s === 1 ? wallFace(W(X2, z), W(X2, d)) : wallFace(W(X2, d), W(X2, z));
    for (const f of [west, eastWall]) {
      const windows = [0.26, 0.7].map((t) => ({
        u: f.length * t,
        w: 1.24,
        base: 10.92,
        height: 5.03,
        depth: 0.31,
      }));
      panelWall(out, f, 0, f.length, 0.47, top, p.detail ? windows : [], p);
      if (p.detail) cornice(out, f, 0, f.length, 18.81, p);
    }
    if (p.detail) {
      for (const x1 of [x + 0.32, X2 - 0.32])
        B(
          out,
          'trim',
          x1 - 0.52,
          x1 + 0.54,
          0.45,
          top,
          Math.min(z, z + s * 0.73),
          Math.max(z, z + s * 0.73),
          stone,
        );
      cornice(out, end, -w, w, 18.77, p);
    }
  }
}
/** The two transept roofs carried on to each other over the crossing, between tower and choir. */
function crossing(out, p) {
  const [southZ, northZ] = [center + 5.05, center - 5.05];
  const south = { west: [-9.55, 19.92, southZ], ridge: [-3.74, 27.32, southZ], east: [2.07, 19.92, southZ] };
  // The north transept is narrower: its slope runs on a little, into the choir's west wall.
  const north = { west: [-10.59, 19.92, northZ], ridge: [-5.585, 27.32, northZ], east: [0, 19.06, northZ] };
  ribbedRoof(out, north.west, south.west, south.ridge, north.ridge, p.roof, 'roof', slate, 17);
  ribbedRoof(out, south.east, north.east, north.ridge, south.ridge, p.roof, 'roof', slate, 18);
  // The end of the nave under the tower, down to these roofs.
  B(out, 'wall', -7.12, -6.46, 19.9, 24.42, northZ, southZ, gray);
}
/** The point of the choir's wall nearest to an outer point of the ambulatory. */
function onChoirWall([x, z]) {
  let best;
  for (const [i, a] of choirRing.entries()) {
    const b = choirRing[(i + 1) % choirRing.length],
      d = [b[0] - a[0], b[1] - a[1]],
      t = Math.max(0, Math.min(1, ((x - a[0]) * d[0] + (z - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))),
      q = [a[0] + d[0] * t, a[1] + d[1] * t],
      far = Math.hypot(x - q[0], z - q[1]);
    if (!best || far < best.far) best = { q, far };
  }
  return best.q;
}
function choir(out, p) {
  const apron = smoothRing.slice(6, 18);
  const ring = [[-0.72, -15.4], [-0.72, -7.9], [-0.72, 7.9], ...apron];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.2) continue;
    const f = wallFace(W(...a), W(...b)),
      l = f.length;
    panelWall(
      out,
      f,
      0,
      l,
      0.58,
      10.92,
      l > 2.4 && i < ring.length - 2
        ? [{ u: l * 0.51, base: 2.31, w: Math.min(1.86, l * 0.49), height: 5.74, style: 'point' }]
        : [],
      p,
    );
    plate(out, 'trim', f, 0, l, 10.61, 10.94, 0.11, pale);
    const far = [a[0], 10.96, a[1]],
      next = [b[0], 10.96, b[1]];
    const inward = (q) => {
      const [x, z] = onChoirWall(q);
      return [x, 14.13, z];
    };
    ribbedRoof(
      out,
      far,
      next,
      inward(b),
      inward(a),
      p.detail > 1 ? p.roof : 1,
      'roof',
      lighter,
      43 + i,
    );
  }
  for (let i = 0; i < choirRing.length; i++) {
    const a = choirRing[i],
      b = choirRing[(i + 1) % choirRing.length],
      f = wallFace(W(...a), W(...b)),
      l = f.length;
    const bays = l > 8 ? [0.25, 0.72] : [0.5];
    const openings = bays.map((t) => ({
      u: l * t,
      w: Math.min(2.81, (l * 0.6) / bays.length),
      base: 14.24,
      height: 8.25,
      style: 'point',
      depth: 0.55,
    }));
    panelWall(out, f, 0, l, 10.4, 25.96, openings, p, gray);
    cornice(out, f, 0, l, 24.89, p);
    const cap = ([x, z]) => [Math.min(x, 17.64), 32.33, center];
    const A = [a[0], 25.81, a[1]],
      B2 = [b[0], 25.81, b[1]],
      C = cap(b),
      D = cap(a);
    if (Math.hypot(C[0] - D[0], C[2] - D[2]) < 1e-3) T(out, 'roof', A, B2, C, slate);
    else ribbedRoof(out, A, B2, C, D, p.roof, 'roof', slate, 57 + i);
  }
  for (const [i, station] of [
    [3.49, -16.4, 3.7, -9.48],
    [9.38, -16.11, 9.7, -9.68],
    [15.6, -15.26, 14.6, -9.56],
    [22.78, -13.98, 17.05, -7.9],
    [28.38, -10.04, 19.53, -6.0],
    [30.3, -4.63, 21.36, -3.63],
    [28.55, 0.26, 20.65, -0.29],
    [25.6, 3.84, 17.53, 2.51],
    [19.53, 9.75, 15.13, 3.94],
    [12.89, 10.92, 11.1, 4.29],
    [7.43, 11.44, 7.4, 4.29],
  ].entries()) {
    const [x, z, a, b] = station;
    flyer(out, [x, z], [a, b], p, i);
  }
}
function flyer(out, outer, inner, p, index) {
  const [x, z] = outer,
    dx = inner[0] - x,
    dz = inner[1] - z,
    m = Math.hypot(dx, dz);
  const u = [dx / m, dz / m],
    v = [-u[1], u[0]];
  const at = (d, y, w) => [x + u[0] * d + v[0] * w, y, z + u[1] * d + v[1] * w];
  const shaft = (bottom, top, w, W) => {
    const a = [
      [-w, -w],
      [w, -w],
      [w, w],
      [-w, w],
    ].reverse();
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      Q(
        out,
        'trim',
        at(a[i][0], bottom, a[i][1]),
        at(a[j][0], bottom, a[j][1]),
        at((a[j][0] * W) / w, top, (a[j][1] * W) / w),
        at((a[i][0] * W) / w, top, (a[i][1] * W) / w),
        pale,
      );
    }
  };
  shaft(0.48, 15.5, 0.76, 0.66);
  shaft(15.48, 18.1, 0.83, 0.53);
  shaft(18.0, 22.75 + (index % 3) * 0.17, 0.53, 0.058);
  const H = (s) => [14.25 + 9.25 * s, 13.12 + 3.1 * s + 5.1 * s * (2 - s)];
  const n = p.detail ? Math.ceil(p.arch * 0.67) : 2;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n,
      [ta, ba] = H(a),
      [tb, bb] = H(b);
    for (const s of [-1, 1]) {
      const w = s * 0.32;
      const panel = [
        at(a * m, ba, w),
        at(b * m, bb, w),
        at(b * m, tb + 0.72, w),
        at(a * m, ta + 0.72, w),
      ];
      if (s < 0) panel.reverse();
      Q(out, 'trim', ...panel, pale);
    }
    Q(
      out,
      'trim',
      at(a * m, ta + 0.72, -0.32),
      at(b * m, tb + 0.72, -0.32),
      at(b * m, tb + 0.72, 0.32),
      at(a * m, ta + 0.72, 0.32),
      gray,
    );
    if (p.detail)
      Q(
        out,
        'trim',
        at(a * m, ba, 0.32),
        at(b * m, bb, 0.32),
        at(b * m, bb, -0.32),
        at(a * m, ba, -0.32),
        stone,
      );
  }
}

function tower(out, p) {
  const x = -12.45,
    z = -2.34,
    w = 6.02;
  const square = (a, y) => [
    [x - a, y, z + a],
    [x + a, y, z + a],
    [x + a, y, z - a],
    [x - a, y, z - a],
  ];
  B(out, 'wall', x - w, x + w, 24.4, 37.62, z - w, z + w, gray);
  B(out, 'trim', x - 6.19, x + 6.19, 35.8, 36.37, z - 6.19, z + 6.19, pale);
  if (p.detail) {
    const belt = square(w, 32.3);
    for (let i = 0; i < belt.length; i++) {
      const a = belt[i],
        b = belt[(i + 1) % belt.length],
        f = wallFace(W(a[0], a[2]), W(b[0], b[2]));
      plate(out, 'trim', f, -0.1, f.length + 0.1, 30.75, 31.06, 0.061, pale);
      plate(
        out,
        'window',
        f,
        f.length * 0.48 - 0.26,
        f.length * 0.48 + 0.26,
        32.48,
        34.72,
        0.031,
        glass,
      );
    }
  }
  const corners = square(w, 37.6);
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 4],
      f = wallFace(W(a[0], a[2]), W(b[0], b[2]));
    const count = p.detail ? 3 : 2;
    const wins = Array.from({ length: count }, (_, j) => ({
      u: ((j + 0.5) * f.length) / count,
      base: 39.26,
      w: 2.05,
      height: 7.3,
      depth: 0.83,
      style: 'round',
    }));
    panelWall(out, f, 0, f.length, 36.36, 49.92, wins, p);
    if (p.detail) {
      for (const at of [0, f.length])
        fbox(out, 'trim', f, at - 0.39, at + 0.39, 37.6, 49.7, 0, 0.36, pale);
      cornice(out, f, 0, f.length, 48.96, p);
    }
  }
  B(out, 'trim', x - 6.33, x + 6.33, 49.52, 50.13, z - 6.33, z + 6.33, pale);
  for (const [h, a, H, b, mat] of [
    [50.05, 6.28, 61.22, 1.55, 'roof'],
    [61.22, 1.55, 64.2, 1.19, 'copper'],
    [66.07, 1.12, 75.91, 0.24, 'copper'],
  ]) {
    const lower = square(a, h),
      upper = square(b, H);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      ribbedRoof(
        out,
        lower[i],
        lower[j],
        upper[j],
        upper[i],
        p.detail > 1 ? p.roof : 1,
        mat,
        mat === 'roof' ? slate : copper,
        77 + i,
      );
    }
  }
  for (const u of [-0.89, 0.89])
    for (const v of [-0.89, 0.89])
      B(
        out,
        'copper',
        x + u - 0.18,
        x + u + 0.18,
        64.17,
        66.11,
        z + v - 0.17,
        z + v + 0.17,
        copper,
      );
  B(out, 'copper', x - 1.22, x + 1.22, 65.95, 66.36, z - 1.22, z + 1.22, copper);
  if (p.detail) {
    for (const s of [-1, 1]) {
      const f = F(x + s * 3.95, z, -s);
      const at = f.P(0, 0, 0.44);
      fbox(out, 'roof', f, -0.82, 0.82, 53.37, 55.56, -0.83, 0.44, lighter);
      plate(
        out,
        'window',
        facade([at[0], at[2]], f.along),
        -0.43,
        0.43,
        53.63,
        55.11,
        0.027,
        glass,
      );
    }
  }
  lathe(
    out,
    'gilt',
    W(x, z),
    [
      [75.85, 0.22, 0.22],
      [76.2, 0.4, 0.4],
      [76.44, 0.27, 0.27],
      [78.33, 0.32, 0.31],
      [78.52, 0.22, 0.22],
      [79.0, 0.18, 0.18],
    ],
    p.detail ? 7 : 5,
    gold,
  );
  for (const s of [-1, 1]) {
    const A = [x + s * 0.08, 78.68, z - 0.21],
      B2 = [x + s * 1.13, 79.54, z - 0.22],
      C = [x + s * 0.53, 77.82, z + 0.25],
      D = [x + s * 0.07, 77.74, z + 0.23];
    Q(out, 'gilt', A, B2, C, D, gold);
    Q(out, 'gilt', D, C, B2, A, tint(gold, 0.86));
  }
  B(out, 'gilt', x + 0.31, x + 0.44, 77.64, 80.0, z - 0.33, z - 0.18, gold);
}
function build(out, p) {
  foundations(out, p);
  nave(out, p);
  transepts(out, p);
  crossing(out, p);
  choir(out, p);
  tower(out, p);
}
export const buildSkyline = outward((out) => build(out, variants[0]), { grade: -15, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, variants[1]), { grade: -15, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, variants[2]), { grade: -15 });
export const buildCloseup = outward((out) => build(out, variants[3]), { grade: -15 });
export const buildMaster = buildCloseup;
