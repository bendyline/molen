import {
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.78 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.88 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
};
const color = {
  cream: rgb('ddd0ad'),
  ivory: rgb('eedcb5'),
  inlay: rgb('b2a687'),
  stone: rgb('b4ae9d'),
  roof: rgb('924c42'),
  ridge: rgb('7b4940'),
  blue: rgb('607889'),
  glass: rgb('55758b'),
  trim: rgb('384952'),
  iron: rgb('778c89'),
  copper: rgb('609b83'),
  copperShade: rgb('497765'),
  plank: rgb('695547'),
};
const uv = [
  [0.35, 0.38],
  [0.66, 0.38],
  [0.66, 0.63],
  [0.35, 0.63],
];
const {
  outline,
  parts,
  axes: { u, v },
} = site;
const point = (x, y, z) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const xz = (x, z) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const plan = ([x, z]) => [x * u[0] + z * u[1], x * v[0] + z * v[1]];
const backref = (i, ring = outline) => ring[(i + 1) % ring.length];
const clockwise = outwardRing(outline)[0] !== outline[0];
const face = (i) =>
  clockwise ? wallFace(backref(i), outline[i]) : wallFace(outline[i], backref(i));
const faceEave = 10.35;
const north = face(1);
const station = (x) => (north.length * (site.plan[2][0] - x)) / (site.plan[2][0] - site.plan[1][0]);
const window = (a, w, lo, hi, columns = 2, rows = 3) => ({
  a: a - w / 2,
  b: a + w / 2,
  lo,
  hi,
  columns,
  rows,
});

function panel(out, F, a, b, y0, y1, d, role, tint) {
  if (b - a < 0.005 || y1 - y0 < 0.005) return;
  const P = F.P;
  quad4(out, role, P(a, y0, d), P(b, y0, d), P(b, y1, d), P(a, y1, d), tint);
}
function reveal(out, F, { a, b, lo, hi }, depth) {
  const P = F.P;
  quad4(out, 'stucco', P(a, lo, 0), P(a, lo, depth), P(a, hi, depth), P(a, hi, 0), color.inlay);
  quad4(out, 'stucco', P(b, lo, depth), P(b, lo, 0), P(b, hi, 0), P(b, hi, depth), color.inlay);
  quad4(out, 'stucco', P(a, hi, depth), P(b, hi, depth), P(b, hi, 0), P(a, hi, 0), color.inlay);
  quad4(out, 'base', P(a, lo, 0), P(b, lo, 0), P(b, lo, depth), P(a, lo, depth), color.stone);
}
function glazing(out, F, w, detail) {
  const { a, b, lo, hi, columns, rows } = w,
    d = -0.235,
    r = 0.071,
    P = F.P;
  reveal(out, F, w, d);
  panel(out, F, a, b, lo, hi, d, 'metal', color.trim);
  const A = a + r,
    B = b - r,
    L = lo + r,
    H = hi - r;
  out.addQuad(
    'glass',
    'metric:uv',
    [P(A, L, d + 0.006), P(B, L, d + 0.006), P(B, H, d + 0.006), P(A, H, d + 0.006)],
    [F.normal[0], 0, F.normal[1]],
    uv,
    color.glass,
  );
  if (detail === 0) return;
  const xs = detail === 1 ? Math.min(columns, 3) : columns,
    ys = detail === 3 ? rows : Math.min(rows, 3);
  for (let j = 1; j < xs; j++) {
    const x = A + ((B - A) * j) / xs;
    if (detail > 1)
      fbox(out, 'metal', F, x - 0.022, x + 0.022, L, H, d + 0.008, d + 0.047, color.trim);
    else panel(out, F, x - 0.025, x + 0.025, L, H, d + 0.018, 'metal', color.trim);
  }
  for (let j = 1; j < ys; j++) {
    const y = L + ((H - L) * j) / ys;
    panel(out, F, A, B, y - 0.021, y + 0.021, d + 0.019, 'metal', color.trim);
  }
  if (detail > 1)
    fbox(out, 'base', F, a - 0.065, b + 0.065, lo - 0.065, lo - 0.014, -0.172, 0.105, color.stone);
}
function wall(out, F, base, eave, holes, detail) {
  if (detail === 0) panel(out, F, 0, F.length, base, eave, 0, 'stucco', color.cream);
  else {
    const cuts = [0, ...holes.flatMap((h) => [h.a, h.b]), F.length].sort((a, b) => a - b);
    for (let j = 1; j < cuts.length; j++) {
      const a = cuts[j - 1],
        b = cuts[j],
        mid = (a + b) / 2;
      let y = base;
      for (const w of holes.filter((w) => w.a < mid && mid < w.b).sort((a, b) => a.lo - b.lo)) {
        panel(out, F, a, b, y, w.lo, 0, 'stucco', color.cream);
        y = w.hi;
      }
      panel(out, F, a, b, y, eave, 0, 'stucco', color.cream);
    }
  }
  for (const w of holes) {
    if (detail === 0) {
      panel(out, F, w.a, w.b, w.lo, w.hi, 0.008, 'metal', color.trim);
      continue;
    }
    if (w.portal) {
      reveal(out, F, w, -1.18);
      continue;
    }
    if (w.entry) {
      reveal(out, F, w, -0.155);
      panel(out, F, w.a, w.b, w.lo, w.hi, -0.146, 'metal', color.trim);
      panel(
        out,
        F,
        w.a + 0.091,
        w.b - 0.091,
        w.lo + 0.014,
        w.hi - 0.096,
        -0.128,
        'wood',
        color.plank,
      );
      continue;
    }
    glazing(out, F, w, detail);
  }
}

const central = [
  [-20.45, 5.77],
  [-12.03, 5.62],
  [-3.67, 5.53],
];
const west = [
  [-42.12, 5.99],
  [-34.0, 3.57],
  [-28.5, 2.95],
];
const east = [
  [5.85, 2.63],
  [11.15, 2.55],
  [16.45, 2.55],
  [21.73, 2.51],
];
const elevationWindows = [...central, ...west, ...east];
function northernFace(out, detail) {
  const lower = -0.99,
    upper = site.doors.find((p) => p.entry === 'main').terrainDatum - site.terrainDatum + 0.62;
  const exact = station(-12.03);
  const holes = elevationWindows
    .flatMap(([x, w]) => [
      window(station(x), w, 1.0, 4.47, w > 4.8 ? 9 : 6, 6),
      window(station(x), w, 5.33, 9.7, w > 4.8 ? 9 : 6, 7),
    ])
    .filter((w) => Math.abs((w.a + w.b) / 2 - exact) > 0.05 || w.lo > 4);
  const opening = { ...window(exact, 5.62, upper - 0.62, 4.64), portal: true };
  holes.push(opening);
  wall(out, north, lower, faceEave, holes, detail);
  panel(out, north, 0, opening.a, lower, 0.54, 0.026, 'base', color.stone);
  panel(out, north, opening.b, north.length, lower, 0.54, 0.026, 'base', color.stone);
  if (detail > 0) {
    const Back = facade(
      north.origin.map((x, i) => x - north.normal[i] * 1.18),
      north.along,
    );
    panel(out, Back, opening.a, opening.b, 4.03, 4.64, 0, 'stucco', color.inlay);
    for (const [a, b] of [
      [opening.a, exact - 0.91],
      [exact + 0.91, opening.b],
    ])
      panel(out, Back, a, b, opening.lo, 4.03, 0, 'stucco', color.inlay);
    panel(out, Back, exact - 0.92, exact + 0.92, upper, 4.03, 0.012, 'metal', color.trim);
    panel(out, Back, exact - 0.81, exact + 0.81, upper + 0.05, 3.89, 0.032, 'wood', color.plank);
    for (let i = 0; i < 4; i++) {
      const offset = -1.145 + i * 0.354;
      fbox(
        out,
        'base',
        north,
        exact - 1.14,
        exact + 1.14,
        upper - 0.66,
        upper - i * 0.155,
        offset,
        offset + 0.355,
        color.stone,
      );
    }
    for (const [x, w] of central) balcony(out, north, station(x), w, detail);
  }
  const pilasters = detail === 0 ? [-25.6, 3.11] : [-46.1, -25.6, -16.42, -7.81, 3.11, 25.81];
  for (const x of pilasters) {
    const middle = x >= -25.6 && x <= 3.11,
      center = station(x),
      w = middle ? 0.79 : 0.57,
      y = middle ? 12.64 : 10.85;
    fbox(
      out,
      'stucco',
      north,
      Math.max(center - w / 2, 0),
      Math.min(north.length, center + w / 2),
      0.25,
      y,
      -0.035,
      0.195,
      color.ivory,
    );
  }
}

function balcony(out, F, center, w, detail) {
  const left = center - w * 0.49,
    right = center + w * 0.49,
    count = detail === 3 ? 12 : 6,
    lo = 4.79,
    hi = 5.06;
  const arc = (t) => 0.22 + 1.05 * Math.sin(Math.PI * t);
  const railAt = (t, y) => F.P(left + (right - left) * t, y, arc(t));
  for (let i = 0; i < count; i++) {
    const a = i / count,
      b = (i + 1) / count,
      A = railAt(a, hi),
      B = railAt(b, hi);
    const I = F.P(left + (right - left) * a, hi, -0.035),
      J = F.P(left + (right - left) * b, hi, -0.035);
    quad4(out, 'base', I, A, B, J, color.stone);
    quad4(out, 'base', railAt(a, lo), railAt(b, lo), B, A, color.stone);
    quad4(
      out,
      'base',
      F.P(left + (right - left) * b, lo, -0.035),
      railAt(b, lo),
      railAt(a, lo),
      F.P(left + (right - left) * a, lo, -0.035),
      color.stone,
    );
    if (detail === 1) continue;
    const h = hi + 0.91;
    tube(out, 'metal', railAt(a, h), railAt(b, h), 0.028, color.iron, 4);
    tube(out, 'metal', railAt(a, hi + 0.132), railAt(b, hi + 0.132), 0.02, color.iron, 4);
    tube(out, 'metal', railAt(a, hi), railAt(a, h), 0.019, color.iron, 4);
    if (detail === 3 && i % 2 === 0) {
      const t = (i + 1) / count;
      const ring = Array.from({ length: 10 }, (_, j) => {
        const m = (j * Math.PI) / 5;
        return railAt(t + Math.cos(m) * (0.27 / w), hi + 0.53 + Math.sin(m) * 0.277);
      });
      tubePath(out, 'metal', ring, 0.016, color.iron, 4, true);
    }
  }
}
function chord(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
function clip(poly, axis, line, greater) {
  const result = [];
  for (let k = 0; k < poly.length; k++) {
    const a = poly[k],
      b = poly[(k + 1) % poly.length];
    const aia = greater ? a[axis] >= line : a[axis] <= line,
      bia = greater ? b[axis] >= line : b[axis] <= line;
    if (aia) result.push(a);
    if (aia !== bia) result.push(chord(a, b, (line - a[axis]) / (b[axis] - a[axis])));
  }
  return result.filter(
    (p, i) => !i || Math.hypot(...p.map((x, j) => x - result[i - 1][j])) > 0.000004,
  );
}
function flatPoly(out, ring, height, role, tint) {
  const idx = earcut(ring.flat());
  for (let k = 0; k < idx.length; k += 3) {
    const [a, b, c] = idx.slice(k, k + 3).map((i) => ring[i]);
    const signed = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(signed) < 0.00000001) continue;
    const [p, q, r] = (signed < 0 ? [a, b, c] : [a, c, b]).map(([x, z]) =>
      point(x, height([x, z]), z),
    );
    tri(out, role, p, q, r, tint);
  }
}
function rowsBetween(profile, depth) {
  for (let i = 1; i < profile.length; i++) {
    const [z, y0] = profile[i - 1],
      [end, y1] = profile[i];
    if (depth <= end + 0.000001) return y0 + ((y1 - y0) * (depth - z)) / (end - z);
  }
  return profile.at(-1)[1];
}
function roof(out, part, detail) {
  const ring = part.outline.map(plan);
  const centralPart = part.id === 35184947679281,
    front = centralPart || part.id === 35184947679282 || part.id === 35184947679280;
  const roofAxis = part.id === 35184947679278 ? 0 : 1;
  const vals = ring.map((p) => p[roofAxis]),
    min = Math.min(...vals),
    max = Math.max(...vals),
    span = max - min;
  const eave = front ? faceEave : 8.32,
    ridge = centralPart ? 16.18 : front ? 14.63 : 12.46;
  const profile = [
    [min, eave],
    [min + span * 0.082, eave + 2.42],
    [min + span * 0.159, eave + 3.32],
    [(max + min) / 2, ridge],
    [max - span * 0.159, eave + 3.32],
    [max - span * 0.082, eave + 2.42],
    [max, eave],
  ];
  const P = (p) => rowsBetween(profile, p[roofAxis]);
  for (let j = 1; j < profile.length; j++) {
    const a = profile[j - 1][0],
      b = profile[j][0],
      poly = clip(clip(ring, roofAxis, a, true), roofAxis, b, false);
    if (poly.length >= 3) flatPoly(out, poly, P, 'tile', color.roof);
  }
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      F = wallFace(xz(...b), xz(...a));
    const c = [
      0,
      1,
      ...profile
        .slice(1, -1)
        .map(([n]) => (n - a[roofAxis]) / (b[roofAxis] - a[roofAxis]))
        .filter((x) => x > 0 && x < 1),
    ].sort((a, b) => a - b);
    for (let j = 1; j < c.length; j++) {
      const p = chord(a, b, c[j - 1]),
        q = chord(a, b, c[j]),
        dp = P(p),
        dq = P(q),
        base = eave - 0.061;
      if (Math.max(dp, dq) - base < 0.067) continue;
      quad4(
        out,
        'tile',
        point(q[0], base, q[1]),
        point(p[0], base, p[1]),
        point(p[0], dp, p[1]),
        point(q[0], dq, q[1]),
        color.ridge,
      );
    }
    if (detail > 0 && Math.max(P(a), P(b)) < eave + 0.165)
      fbox(out, 'metal', F, 0, F.length, eave - 0.078, eave + 0.019, -0.018, 0.105, color.trim);
  }
  if (!front) return;
  const windows = centralPart
    ? central
    : part.id === 35184947679282
      ? [
          [-41.2, 5.63],
          [-31.49, 5.76],
        ]
      : east.map(([x]) => [x, 1.22]);
  for (const [x, w] of windows) roofWindow(out, profile, x, w, detail);
}
function roofWindow(out, profile, x, width, detail) {
  const from = x - width * 0.5,
    to = x + width * 0.5;
  const depth = profile[0][0];
  const left = [depth + 0.12, profile[1][0], profile[2][0], profile[2][0] + 0.69];
  const G = (x, z, lift = 0.027) => point(x, rowsBetween(profile, z) + lift, z - 0.047);
  for (let i = 1; i < left.length; i++) {
    const lo = left[i - 1],
      hi = left[i];
    const a = G(from, lo),
      b = G(to, lo),
      c = G(to, hi),
      d = G(from, hi);
    const rise = rowsBetween(profile, hi) - rowsBetween(profile, lo);
    const normal = v.map((q) => q * -rise);
    const n = Math.hypot(...normal, hi - lo);
    out.addQuad(
      'glass',
      'metric:uv',
      [b, a, d, c],
      [normal[0] / n, (hi - lo) / n, normal[1] / n],
      uv,
      color.blue,
    );
    const count = detail === 0 ? 0 : detail === 1 ? 4 : Math.max(3, Math.round(width / 0.57));
    for (let k = 0; detail > 0 && k <= count; k++) {
      const g = from + (width * k) / Math.max(count, 1),
        w = k === 0 || k === count ? 0.043 : 0.018;
      quad4(
        out,
        'metal',
        G(g + w, lo, 0.055),
        G(g - w, lo, 0.055),
        G(g - w, hi, 0.055),
        G(g + w, hi, 0.055),
        color.trim,
      );
    }
    if (detail > 0)
      quad4(
        out,
        'metal',
        G(to, hi - 0.036, 0.058),
        G(from, hi - 0.036, 0.058),
        G(from, hi + 0.035, 0.058),
        G(to, hi + 0.035, 0.058),
        color.trim,
      );
  }
}
function lantern(out, part, detail) {
  const ring = part.outline.map(plan),
    center = ring.reduce((sum, p) => sum.map((v, i) => v + p[i] / ring.length), [0, 0]);
  const scope = (s) => ring.map((p) => p.map((v, i) => center[i] + s * (v - center[i])));
  const base = 14.58,
    collar = 16.85,
    deck = 17.87;
  const profiles = [
    [ring, base],
    [ring, collar],
    [scope(1.095), collar + 0.11],
    [scope(1.095), deck],
    [scope(1.145), deck + 0.17],
    [scope(0.78), deck + 0.46],
    [scope(0.43), deck + 0.61],
  ];
  for (let j = 1; j < profiles.length; j++) {
    const [lower, y0] = profiles[j - 1],
      [upper, y1] = profiles[j];
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length,
        a = lower[i],
        b = lower[k],
        c = upper[k],
        d = upper[i];
      const tint = j !== 3 ? (i % 3 === 0 ? color.copperShade : color.copper) : color.copperShade;
      quad4(
        out,
        'copper',
        point(...[b[0], y0, b[1]]),
        point(a[0], y0, a[1]),
        point(d[0], y1, d[1]),
        point(c[0], y1, c[1]),
        tint,
      );
      if (j === 3 && detail > 0) {
        const F = wallFace(xz(...b), xz(...a));
        const bars = detail === 3 ? 6 : 3;
        for (let k = 1; k < bars; k++) {
          const y = y0 + 0.085 + ((y1 - y0 - 0.2) * k) / bars;
          panel(out, F, 0.095, F.length - 0.095, y - 0.025, y + 0.026, 0.019, 'metal', color.trim);
        }
      }
    }
  }
  flatPoly(out, profiles.at(-1)[0], () => profiles.at(-1)[1], 'copper', color.copperShade);
}
function rearAndWings(out, detail) {
  const side = new Map([
    [2, 8.42],
    [3, 8.42],
    [4, 8.42],
    [5, 8.42],
    [6, 8.42],
    [7, 8.42],
    [8, 8.42],
    [9, 8.42],
    [10, 8.42],
  ]);
  for (let i = 0; i < outline.length; i++) {
    if (i === 1) continue;
    const F = face(i),
      eave = side.get(i) ?? faceEave,
      base =
        Math.min(
          site.floorControls.perimeter[i],
          site.floorControls.perimeter[(i + 1) % outline.length],
        ) -
        site.terrainDatum -
        0.31;
    const openings = [];
    const bays = Math.max(1, Math.round(F.length / 4.5)),
      centralArc = i >= 12 && i <= 17,
      plain = i === 2 || i === 4 || i === 19 || i === 20 || i === 21 || i === 22;
    if (!plain && F.length > 1.65)
      for (let i = 0; i < bays; i++) {
        const x = (F.length * (i + 0.5)) / bays,
          w = Math.min((F.length * 0.63) / bays, centralArc ? 1.1 : 1.96);
        openings.push(
          window(x, w, 1.27, 4.39, w > 1.4 ? 4 : 2, 5),
          window(x, w, 5.47, Math.min(eave - 0.35, 8.97), w > 1.4 ? 4 : 2, 5),
        );
      }
    const d = detail > 0 ? site.doors.find((door) => door.edge === i) : undefined;
    const clearance = d?.terrainDatum - site.terrainDatum;
    const door = d
      ? { ...window(d.along, 1.27, clearance + 0.19, clearance + 2.42), entry: true }
      : undefined;
    const cut = door
      ? openings.filter((w) => w.b <= door.a || w.a >= door.b || w.lo >= door.hi)
      : openings;
    if (door) cut.push(door);
    wall(out, F, base, eave, cut, detail);
    if (door) {
      panel(out, F, 0, door.a, base, 0.65, 0.032, 'base', color.stone);
      panel(out, F, door.b, F.length, base, 0.65, 0.032, 'base', color.stone);
      fbox(
        out,
        'base',
        F,
        door.a - 0.15,
        door.b + 0.15,
        clearance - 0.11,
        door.lo,
        -0.16,
        0.43,
        color.stone,
      );
    } else panel(out, F, 0, F.length, base, 0.65, 0.032, 'base', color.stone);
    if (F.length > 0.97)
      fbox(out, 'stucco', F, 0, F.length, eave - 0.18, eave + 0.015, -0.05, 0.124, color.ivory);
  }
}
function build(out, detail) {
  northernFace(out, detail);
  rearAndWings(out, detail);
  for (const p of parts) {
    if (p.id === 35184948145277) lantern(out, p, detail);
    else roof(out, p, detail);
  }
}

export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
