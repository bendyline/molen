import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.67 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.85 },
};
const C = {
  wall: rgb('ded9c6'),
  stone: rgb('b1aa96'),
  trim: rgb('d6cbb0'),
  roof: rgb('838987'),
  glass: rgb('4f5c5f'),
  door: rgb('655b4b'),
  shadow: rgb('97907a'),
  light: rgb('e7dfc9'),
};
const F = facade(site.frame.origin, site.frame.axis),
  G = site.grade;
const xy = (u, d) => {
  const [x, , z] = F.P(u, 0, d);
  return [x, z];
};
const north = wallFace(...site.north),
  south = wallFace(...site.south);
const box = (out, s, S, u, v, h, k, d, e, t = C[s]) => fbox(out, s, S, u, v, G + h, G + k, d, e, t);
const shellTop = 17.63,
  galleryFloor = 9.04,
  galleryHead = 14.81,
  terraceTop = 3.43;
function window(out, S, u, y, w, h, level, { arched = false, door = false } = {}) {
  const s = door ? 'door' : 'glass',
    r = w * 0.5,
    P = (du, v) => S.P(u + du, G + y + v, 0.062);
  if (level >= 2) {
    opening(out, S, u, G + y, w, h, {
      head: arched ? 'round' : 'flat',
      frameSlot: 'trim',
      glassSlot: s,
      frame: C.trim,
      glass: C[s],
      frameWidth: 0.114,
      frameDepth: 0.15,
      d: 0.061,
      mullions: door ? 0 : level === 3 ? 2 : 1,
      transoms: door ? 0 : level === 3 ? 4 : 2,
      sill: !door,
    });
  } else if (arched) {
    const arc = roundArch(r, level ? 6 : 4)
      .slice()
      .reverse();
    fan(out, s, [P(-r, 0), P(r, 0), ...arc.map(([x, v]) => P(x, h - r + v))], C[s]);
  } else quad4(out, s, P(-r, 0), P(r, 0), P(r, h), P(-r, h), C[s]);
}

function balustrade(out, S, start, end, height, d, level) {
  box(out, 'trim', S, start, end, height, height + 0.14, d - 0.1, d + 0.1);
  box(out, 'trim', S, start, end, height + 0.82, height + 0.98, d - 0.1, d + 0.1, C.light);
  if (level === 0) return;
  const count = Math.ceil((end - start) / (level === 1 ? 0.66 : 0.43));
  for (let i = 0; i < count; i++) {
    const u = start + ((i + 0.5) * (end - start)) / count;
    box(out, 'trim', S, u - 0.071, u + 0.071, height + 0.1, height + 0.85, d - 0.069, d + 0.069);
  }
}

function simplify(ring) {
  return ring.filter(([x, z], i) => {
    const [a, b] = ring.at(i - 1),
      [c, d] = ring[(i + 1) % ring.length];
    return Math.abs((x - a) * (d - b) - (z - b) * (c - a)) > 0.19 * Math.hypot(c - a, d - b);
  });
}
function house(out, level) {
  const outline = level === 0 ? simplify(site.upper) : site.upper;
  const holes = level === 0 ? site.holes.map(simplify) : site.holes;
  extrude(
    out,
    'stone',
    level === 0 ? simplify(site.northTerrace) : site.northTerrace,
    site.foundation,
    G + terraceTop,
    C.stone,
    { topSlot: 'trim', topColor: C.trim },
  );
  extrude(out, 'stone', outline, site.foundation, G + galleryFloor, C.stone, { holes, top: false });
  for (const [ring, ...courts] of site.recessed)
    extrude(
      out,
      'wall',
      level === 0 ? simplify(ring) : ring,
      G + galleryFloor,
      G + galleryHead,
      C.wall,
      { holes: level === 0 ? courts.map(simplify) : courts, top: false },
    );
  extrude(out, 'wall', outline, G + galleryHead, G + shellTop, C.wall, {
    holes,
    topSlot: 'roof',
    topColor: C.roof,
  });
  const ring = outwardRing(site.upper);
  for (const [i, a] of ring.entries()) {
    const S = wallFace(a, ring[(i + 1) % ring.length]);
    if (S.length < (level === 0 ? 8 : 1.1)) continue;
    box(out, 'trim', S, 0, S.length, 16.89, 17.21, -0.1, 0.22);
    if (level >= 1) {
      box(out, 'trim', S, 0, S.length, 8.78, 9.03, -0.11, 0.16);
      box(out, 'trim', S, 0, S.length, 16.7, 16.88, -0.12, 0.13, C.light);
    }
    if (S.length > 4 && level >= 1)
      balustrade(out, S, 0, S.length, 17.53, 0.03, level === 1 ? 0 : 1);
  }
  const L = north.length;
  const [x, , z] = north.P(0, 0, 0.737);
  const centerBay = facade([x, z], north.along);
  for (let i = 0; i < 7; i++) {
    const u = (L * (i + 0.5)) / 7;
    const S = i > 1 && i < 5 ? centerBay : north;
    window(out, S, u, 4.37, 1.83, 3.52, level);
    window(out, S, u, 10.72, 1.86, 3.69, level, { arched: i > 1 && i < 5 });
    if (level >= 1) box(out, 'trim', S, u - 1.1, u + 1.1, 14.49, 14.67, -0.07, 0.24);
  }
  for (const [h, dep] of [
    [3.45, 0.2],
    [8.89, 0.15],
    [16.23, 0.15],
    [17.32, 0.22],
  ]) {
    box(out, 'trim', north, 0, L, h, h + 0.17, -0.12, dep);
  }
  if (level >= 2)
    for (let h = 4.02; h < 8.75; h += 0.57)
      box(out, 'stone', north, 0.04, L - 0.04, h, h + 0.037, -0.002, 0.035, C.shadow);
  const sides = outwardRing(site.upper);
  for (const [i, a] of sides.entries()) {
    const S = wallFace(a, sides[(i + 1) % sides.length]);
    if (
      S.length < 6 ||
      Math.abs(S.normal[0] * north.normal[0] + S.normal[1] * north.normal[1]) > 0.89
    )
      continue;
    const count = Math.ceil(S.length / 5.12);
    for (let j = 0; j < count; j++) {
      const u = (S.length * (j + 0.5)) / count;
      if (level >= 1) window(out, S, u, 4.75, 1.49, 2.85, Math.min(level, 2));
      window(out, S, u, 10.67, 1.71, 3.52, Math.min(level, 2));
    }
  }
  const southL = south.length;
  const gap = wallFace(xy(-2.1, 35.81), xy(17.01, 35.81));
  for (let i = 0; i <= 5; i++) {
    const x = (gap.length * i) / 5;
    const [a, , b] = gap.P(x, 0, -0.23);
    if (level === 0) {
      box(out, 'trim', gap, x - 0.25, x + 0.25, galleryFloor, galleryHead, -0.47, 0);
      continue;
    }
    const n = level === 1 ? 5 : 10;
    lathe(
      out,
      'trim',
      [a, b],
      [
        [G + galleryFloor, 0.36, 0.36],
        [G + 9.25, 0.35, 0.35],
        [G + 9.44, 0.242, 0.242],
        [G + 14.36, 0.197, 0.197],
        [G + 14.52, 0.33, 0.33],
        [G + galleryHead, 0.35, 0.35],
      ],
      n,
      C.trim,
    );
  }
  box(out, 'trim', gap, -0.35, gap.length + 0.35, 14.78, 15.25, -1.38, 0.27);
  box(out, 'stone', gap, 0, gap.length, 8.95, 9.04, -2.92, 0.015);
  if (level >= 1) balustrade(out, gap, 0, gap.length, 9.05, 0.22, Math.min(level, 2));
  for (const u of [2.69, 7.56, southL - 7.56, southL - 2.69]) {
    window(out, south, u, 10.77, 1.85, 3.62, level);
    if (level >= 2) box(out, 'trim', south, u - 1.1, u + 1.1, 10.55, 10.78, -0.055, 0.16);
  }
  if (level >= 1)
    for (const u of [2.7, 7.55, 12.9, 17.8, 22.75, 27.65, 32.45])
      window(out, south, u, 4.07, 1.83, 3.65, level);
  for (const [d, a, b, w] of [
    [6.58, -9.1, 23.3, 11.9],
    [29.57, -9.43, 23.04, 10.58],
  ])
    gableRoof(out, 'roof', xy(a, d), xy(b, d), w, G + 17.64, G + 18.91, C.roof, {
      overhang: 0.13,
      endSlot: 'roof',
    });
  for (const [u, d] of [
    [-6.75, 5.72],
    [21.02, 5.72],
    [-5.88, 29.09],
    [20.91, 29.09],
  ])
    for (const [h, k, w] of [
      [17.72, 20.14, 0.74],
      [20.13, 20.44, 0.86],
    ])
      box(out, 'trim', F, u - w, u + w, h, k, d - w, d + w);
}

function stairs(out, level) {
  const front = wallFace(xy(24.8, -8.32), xy(-10.41, -8.32));
  const mid = front.length * 0.495;
  const portal = wallFace(xy(9.68, -10.96), xy(5.1, -10.96));
  window(out, portal, portal.length * 0.5, 0, 1.8, 2.86, level, { arched: true, door: true });
  if (level >= 1) {
    balustrade(out, front, 0.28, mid - 3.07, terraceTop, 0.038, Math.min(level, 2));
    balustrade(out, front, mid + 3.07, front.length - 0.28, terraceTop, 0.038, Math.min(level, 2));
  }
  const count = [4, 9, 14, 17][level],
    W = 0.98;
  for (const side of [-1, 1]) {
    function path(t, offset, h) {
      const u = 7.35 + side * (3.58 + 7.5 * t - 0.92 * Math.sin(t * Math.PI)),
        d = -8.41 - 4.61 * t - 1.1 * Math.sin(t * Math.PI);
      const du = side * (7.5 - 0.92 * Math.PI * Math.cos(Math.PI * t)),
        dd = -4.61 - 1.1 * Math.PI * Math.cos(Math.PI * t);
      const L = Math.hypot(du, dd);
      return F.P(u - (dd * offset) / L, G + h, d + (du * offset) / L);
    }
    for (let i = 0; i < count; i++) {
      const a = i / count,
        b = (i + 1) / count,
        h = terraceTop * (1 - a),
        j = terraceTop * (1 - b);
      const A = path(a, -W, h),
        B = path(b, -W, h),
        D = path(a, W, h),
        E = path(b, W, h);
      quad4(out, 'stone', A, D, E, B, C.trim);
      quad4(out, 'stone', B, E, path(b, W, j), path(b, -W, j), C.stone);
      for (const s of [-1, 1]) {
        const k = s * (W + 0.13),
          y0 = h + 0.88,
          y1 = j + 0.88;
        const p = path(a, k, h),
          q = path(b, k, j),
          r = path(b, k, y1),
          t = path(a, k, y0);
        quad4(out, 'trim', ...(s === side ? [p, q, r, t] : [q, p, t, r]), C.stone);
        const other = k + s * 0.14;
        quad4(out, 'trim', path(a, other, y0), t, r, path(b, other, y1), C.light);
        if (level >= 2 && i % 2 === 0) {
          const [x, , z] = path(a, k, h);
          lathe(
            out,
            'trim',
            [x, z],
            [
              [G + h, 0.091, 0.091],
              [G + y0, 0.063, 0.063],
            ],
            4,
            C.light,
          );
        }
      }
    }
  }
}

function links(out, level) {
  for (const { outline } of site.colonnades) {
    extrude(out, 'roof', level === 0 ? simplify(outline) : outline, G + 4.66, G + 5.24, C.roof);
    extrude(
      out,
      'stone',
      level === 0 ? simplify(outline) : outline,
      site.foundation,
      G + 1.03,
      C.stone,
      { topSlot: 'trim', topColor: C.trim },
    );
    const U = outline.map(
      ([x, z]) => (x - site.frame.origin[0]) * F.along[0] + (z - site.frame.origin[1]) * F.along[1],
    );
    const a = Math.min(...U) + 0.72,
      b = Math.max(...U) - 0.63;
    const count = [4, 9, 18, 19][level];
    const plus = a > 0,
      d0 = plus ? 13.37 : 13.1,
      d1 = plus ? 22.77 : 22.13;
    for (const d of [d0, d1]) {
      if (level >= 1) box(out, 'trim', F, a - 0.6, b + 0.58, 4.56, 4.9, d - 0.48, d + 0.54);
      for (let i = 0; i < count; i++) {
        const u = a + ((b - a) * i) / (count - 1);
        if (level === 0) box(out, 'trim', F, u - 0.22, u + 0.22, 1.01, 4.67, d - 0.22, d + 0.22);
        else if (level === 1)
          lathe(
            out,
            'trim',
            xy(u, d),
            [
              [G + 1.01, 0.303, 0.303],
              [G + 1.25, 0.224, 0.224],
              [G + 4.39, 0.194, 0.194],
              [G + 4.7, 0.32, 0.32],
            ],
            4,
            C.light,
          );
        else {
          const p = xy(u, d),
            n = level === 2 ? 8 : 10;
          lathe(
            out,
            'trim',
            p,
            [
              [G + 1.01, 0.315, 0.315],
              [G + 1.19, 0.323, 0.323],
              [G + 1.33, 0.219, 0.219],
              [G + 4.3, 0.198, 0.198],
              [G + 4.56, 0.308, 0.308],
              [G + 4.7, 0.344, 0.344],
            ],
            n,
            C.light,
          );
        }
      }
    }
  }
}
function build(sink, level) {
  const out = withFootprintCaps(sink);
  house(out, level);
  stairs(out, level);
  links(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
