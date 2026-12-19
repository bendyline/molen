import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  ribbon,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  dress: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  brick: { slot: 'trim', graph: 'brick_flemish', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  pave: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  dark: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
};

const C = {
  stone: rgb('b9a992'),
  ruins: rgb('aa9d88'),
  foundation: rgb('a2927d'),
  mortar: rgb('c5b7a0'),
  dress: rgb('c1af98'),
  brick: rgb('a26d53'),
  tile: rgb('b67555'),
  tileMuted: rgb('b17d64'),
  tileRidge: rgb('c38a6a'),
  dark: rgb('4f4439'),
  pave: rgb('b2ac9d'),
};
const crestTints = ['b9ab93', 'a89a85', 'b2a28a', 'bcb09a', 'a89e89'].map(rgb);
const ref = 'palette:#ffffff';
const point = ([x, z], y) => [x, y, z];
const xz = ([x, , z]) => [x, z];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lerp = (a, b, t) => a + (b - a) * t;
const middle = (a, b) => [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)];
const mean = (ring) =>
  ring.reduce(([x, z], p) => [x + p[0] / ring.length, z + p[1] / ring.length], [0, 0]);
const faces = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
const at = (F, u, v) => xz(F.P(u, 0, v));
const rect = (F, u0, u1, v0, v1) =>
  [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ].map(([u, v]) => at(F, u, v));
function window(out, F, u, y, w, h, level, { brick = false, flat = false, mullions = 0 } = {}) {
  if (level < 3) {
    const r = w * 0.5;
    const h0 = y + h - (flat ? 0 : r);
    const head = flat
      ? [
          [-r, 0],
          [r, 0],
        ]
      : roundArch(r, 4);
    fan(
      out,
      'dark',
      [
        F.P(u - r, y, 0.036),
        F.P(u + r, y, 0.036),
        ...head.reverse().map(([x, v]) => F.P(u + x, h0 + v, 0.036)),
      ],
      C.dark,
    );
    return;
  }
  opening(out, F, u, y, w, h, {
    head: flat ? 'flat' : 'round',
    glassSlot: 'dark',
    glass: C.dark,
    frameSlot: brick ? 'brick' : 'dress',
    frame: brick ? C.brick : C.dress,
    frameWidth: (brick && w > 0.46) || mullions ? Math.min(w * 0.17, 0.14) : 0,
    frameDepth: 0.105,
    sill: false,
    mullions,
  });
}

function cap(out, slot, ring, y, color, normal = [0, 1, 0]) {
  if (
    !out.addCap(
      slot,
      ref,
      ring,
      [],
      () => y,
      normal,
      (p) => p,
      color,
    )
  )
    throw Error('Invalid Mystras cap');
}

function curtain(out, points, width, level, seed, closed = false) {
  const count = closed ? points.length : points.length - 1;
  for (let i = 0; i < count; i++) {
    const [x, z, y, h] = points[i],
      [X, Z, Y, H] = points[(i + 1) % points.length];
    const F = wallFace([x, z], [X, Z]),
      L = F.length,
      d = width * 0.5;
    if (L < 0.061) continue;
    const s = F.P;
    const color = crestTints[(i + seed) % crestTints.length];
    quad4(
      out,
      'stone',
      s(0, y - 1.15, d),
      s(L, Y - 1.15, d),
      s(L, Y + H, d),
      s(0, y + h, d),
      color,
    );
    quad4(
      out,
      'stone',
      s(L, Y - 1.15, -d),
      s(0, y - 1.15, -d),
      s(0, y + h, -d),
      s(L, Y + H, -d),
      C.ruins,
    );
    quad4(out, 'dress', s(0, y + h, d), s(L, Y + H, d), s(L, Y + H, -d), s(0, y + h, -d), color);
    if (i === 0 && !closed)
      quad4(
        out,
        'stone',
        s(0, y - 1.15, -d),
        s(0, y - 1.15, d),
        s(0, y + h, d),
        s(0, y + h, -d),
        C.foundation,
      );
    if (i === count - 1 && !closed)
      quad4(
        out,
        'stone',
        s(L, Y - 1.15, d),
        s(L, Y - 1.15, -d),
        s(L, Y + H, -d),
        s(L, Y + H, d),
        C.foundation,
      );
    if (level < 2 || L < 0.54) continue;
    const n = Math.ceil(L / (level === 3 ? 1.8 : 3.2));
    for (let j = 0; j < n; j++) {
      const t = (j + 0.18) / n,
        T = (j + 0.76) / n;
      const u = L * t,
        U = L * T,
        g = lerp(y + h, Y + H, t),
        G = lerp(y + h, Y + H, T);
      const lift = 0.093 + ((j + i + seed) % 5) * 0.071;
      quad4(
        out,
        'stone',
        s(u, g - 0.15, d + 0.045),
        s(U, G - 0.15, d + 0.045),
        s(U, G + lift, d + 0.045),
        s(u, g + lift, d + 0.045),
        color,
      );
      quad4(
        out,
        'dress',
        s(u, g + lift, d + 0.045),
        s(U, G + lift, d + 0.045),
        s(U, G + lift, -d),
        s(u, g + lift, -d),
        C.mortar,
      );
    }
  }
}

function archWall(out, F, y, top, length, depth, center, width, openHeight, level, bed = y - 0.08) {
  const a = center - width / 2,
    b = center + width / 2;
  const spring = y + openHeight - width / 2;
  const h = roundArch(width / 2, [3, 4, 5, 12][level]);
  const s = F.P;
  fbox(out, 'stone', F, 0, a, bed, top, -depth, 0, C.stone);
  fbox(out, 'stone', F, b, length, bed, top, -depth, 0, C.stone);
  for (let i = 1; i < h.length; i++) {
    const [u, v] = h[i - 1],
      [U, V] = h[i];
    const l = u + center,
      r = U + center,
      low = spring + v,
      high = spring + V;
    quad4(out, 'stone', s(l, low, 0), s(r, high, 0), s(r, top, 0), s(l, top, 0), C.stone);
    quad4(
      out,
      'stone',
      s(r, high, -depth),
      s(l, low, -depth),
      s(l, top, -depth),
      s(r, top, -depth),
      C.foundation,
    );
    quad4(
      out,
      'dress',
      s(l, low, -depth),
      s(r, high, -depth),
      s(r, high, 0),
      s(l, low, 0),
      C.dress,
    );
    quad4(out, 'dress', s(l, top, 0), s(r, top, 0), s(r, top, -depth), s(l, top, -depth), C.mortar);
    if (level === 3) {
      const f = 1 + 0.18 / (width / 2);
      quad4(
        out,
        'dress',
        s(l, low, 0.041),
        s(r, high, 0.041),
        s(center + U * f, spring + V * f, 0.041),
        s(center + u * f, spring + v * f, 0.041),
        crestTints[i % crestTints.length],
      );
    }
  }
  for (const [u, sign] of [
    [a, 1],
    [b, -1],
  ]) {
    const d = sign > 0 ? [0, -depth] : [-depth, 0];
    quad4(
      out,
      'dress',
      s(u, y, d[0]),
      s(u, y, d[1]),
      s(u, spring, d[1]),
      s(u, spring, d[0]),
      C.dress,
    );
  }
}

function arcade(out, F, count, length, y, top, depth, level, openness = 0.71) {
  const step = length / count;
  for (let i = 0; i < count; i++) {
    const f = facade(at(F, i * step, 0), F.along);
    const w = step * openness;
    archWall(out, f, y, top, step, depth, step / 2, w, top - y - 0.27, level);
  }
}

function quadRoof(out, R, eave, height, color, level, { hip = false } = {}) {
  const r = outwardRing(R);
  if (r.length !== 4) throw Error('Expected Mystras roof quad');
  let a = r;
  if (dist(r[0], r[1]) > dist(r[1], r[2])) a = [...r.slice(1), r[0]];
  const u = middle(a[0], a[1]),
    v = middle(a[2], a[3]);
  const w = (dist(a[0], a[1]) + dist(a[2], a[3])) * 0.5;
  if (!hip) {
    gableRoof(out, 'tile', u, v, w, eave, eave + height, color, {
      overhang: 0.16,
      endSlot: 'stone',
      endColor: C.stone,
    });
    if (level >= 2)
      beam(
        out,
        'tile',
        point(u, eave + height + 0.04),
        point(v, eave + height + 0.04),
        0.14,
        0.14,
        C.tileRidge,
      );
    return;
  }
  const end = [lerp(u[0], v[0], 0.16), lerp(u[1], v[1], 0.16)];
  const far = [lerp(u[0], v[0], 0.84), lerp(u[1], v[1], 0.84)];
  const [p, q, s, t] = a.map((p) => point(p, eave));
  const e = point(end, eave + height),
    f = point(far, eave + height);
  tri(out, 'tile', p, q, e, color);
  tri(out, 'tile', s, t, f, color);
  quad4(out, 'tile', q, s, f, e, color);
  quad4(out, 'tile', t, p, e, f, color);
  if (level >= 2) beam(out, 'tile', e, f, 0.14, 0.14, C.tileRidge);
}

function polygonRoof(out, ring, y, rise, color) {
  const r = outwardRing(ring),
    c = mean(r);
  const inset = r.map(([x, z]) => [lerp(x, c[0], 0.39), lerp(z, c[1], 0.39)]);
  for (let i = 0; i < r.length; i++) {
    const j = (i + 1) % r.length;
    quad4(
      out,
      'tile',
      point(r[i], y),
      point(r[j], y),
      point(inset[j], y + rise),
      point(inset[i], y + rise),
      color,
    );
  }
  cap(out, 'tile', inset, y + rise, color);
}

function keyedRoof(out, c, F, y, u0, u1, v0, v1, level) {
  const d = v1 - v0,
    l = u1 - u0,
    vc = (v0 + v1) / 2,
    uc = (u0 + u1) / 2;
  gableRoof(out, 'tile', at(F, u0, vc), at(F, u1, vc), d, y, y + c.roof, C.tileMuted, {
    endSlot: 'stone',
    endColor: C.stone,
    overhang: 0.16,
  });
  const width = Math.min(l * 0.48, d * 0.58),
    crossEave = y + 0.06;
  gableRoof(
    out,
    'tile',
    at(F, uc, v0 - 0.06),
    at(F, uc, v1 + 0.06),
    width,
    crossEave,
    y + c.roof + 0.23,
    C.tile,
    { endSlot: 'stone', endColor: C.stone, overhang: 0.16 },
  );
  if (level >= 2)
    beam(
      out,
      'tile',
      point(at(F, uc, v0), y + c.roof + 0.27),
      point(at(F, uc, v1), y + c.roof + 0.27),
      0.105,
      0.105,
      C.tileRidge,
    );
}

function cupola(out, c, F, u, v, y, rise, r, level, large) {
  const center = at(F, u, v),
    n = large ? 8 : level < 2 ? 6 : 8;
  const h = c.drum * (large ? 1 : 0.62),
    capRise = rise * (large ? 1 : 0.68),
    foot = y - 0.14;
  const phase = Math.atan2(F.along[1], F.along[0]) + Math.PI / n;
  const ring = Array.from({ length: n }, (_, i) => {
    const a = phase + (2 * Math.PI * i) / n;
    return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)];
  });
  extrude(out, 'stone', ring, foot, y + h, C.stone, { top: false });
  if (level === 3 || (level === 2 && large)) {
    ribbon(out, 'brick', ring, y + h - 0.19, y + h - 0.032, C.brick, {
      minLength: 0.4,
      inset: 0.008,
      offset: 0.039,
    });
    for (const side of faces(ring))
      window(
        out,
        side,
        side.length * 0.5,
        y + h * 0.22,
        Math.min(side.length * 0.42, h * 0.28),
        h * 0.58,
        level,
        { brick: true },
      );
  }
  lathe(
    out,
    'tile',
    center,
    level === 2
      ? [
          [y + h, r * 1.055, r * 1.055],
          [y + h + capRise * 0.51, r * 0.85, r * 0.85],
          [y + h + capRise * 0.86, r * 0.47, r * 0.47],
          [y + h + capRise, 0.07, 0.07],
        ]
      : [
          [y + h, r * 1.055, r * 1.055],
          [y + h + capRise * 0.36, r * 0.94, r * 0.94],
          [y + h + capRise * 0.69, r * 0.69, r * 0.69],
          [y + h + capRise * 0.91, r * 0.37, r * 0.37],
          [y + h + capRise, 0.07, 0.07],
        ],
    level === 3 ? n * 3 : n,
    C.tile,
    { rotation: phase, capBottom: true },
  );
  if (level === 3 && c.ribs && large) {
    for (let i = 0; i < n; i++) {
      const a = phase + (2 * Math.PI * i) / n;
      const p = (d, dy) => [center[0] + d * Math.cos(a), y + h + dy, center[1] + d * Math.sin(a)];
      const ribs = [
        p(r * 1.06, 0.018),
        p(r * 0.95, capRise * 0.365),
        p(r * 0.7, capRise * 0.695),
        p(r * 0.38, capRise * 0.916),
      ];
      for (let j = 1; j < ribs.length; j++)
        beam(out, 'tile', ribs[j - 1], ribs[j], 0.105, 0.088, C.tileRidge);
    }
  }
}

function apse(out, F, u, v, y, h, r, level) {
  const ring = roundArch(r, level < 2 ? 4 : 8).map(([a, b]) => at(F, u + b * 0.77, v + a));
  extrude(out, 'stone', ring, y - 0.38, y + h, C.stone, { top: false });
  const rim = outwardRing(ring);
  const apex = point(at(F, u - 0.11, v), y + h + r * 0.48);
  for (let i = 0; i < rim.length; i++)
    tri(out, 'tile', point(rim[i], y + h), point(rim[(i + 1) % rim.length], y + h), apex, C.tile);
  if (level >= 1) {
    const front = faces(rim).filter((f) => f.length < r * 1.6);
    const side = front[Math.floor(front.length * 0.5)];
    window(
      out,
      side,
      side.length * 0.5,
      y + h * 0.41,
      Math.min(0.36, side.length * 0.5),
      h * 0.32,
      level,
      { brick: true },
    );
  }
}

function bellTower(out, c, F, u, v, side, level) {
  const w = side * 0.5,
    top = c.base + c.tower,
    bay = Math.min(3.3, c.tower * 0.29),
    start = top - bay;
  const r = rect(F, u - w, u + w, v - w, v + w);
  extrude(out, 'stone', r, c.bottom, start, C.stone);
  for (const f of faces(r)) {
    archWall(out, f, start, top, f.length, 0.42, f.length / 2, side * 0.55, bay - 0.25, level);
    if (level >= 1)
      window(out, f, f.length * 0.5, start - 2.38, 0.62, 1.17, level, { brick: true });
  }
  extrude(
    out,
    'dress',
    rect(F, u - w - 0.09, u + w + 0.09, v - w - 0.09, v + w + 0.09),
    top,
    top + 0.18,
    C.dress,
  );
  if (c.name === 'Pantanassa')
    quadRoof(out, r, top + 0.18, side * 0.3, C.tile, level, { hip: true });
}

function church(out, c, level) {
  const F = facade(c.center, c.axis),
    [u0, u1] = c.u,
    [v0, v1] = c.v;
  const y = c.base + c.eave,
    d = v1 - v0,
    l = u1 - u0,
    uc = (u0 + u1) * 0.5,
    vc = (v0 + v1) * 0.5;
  const compact = c.outline.length === 4;
  const body = compact
    ? c.outline
    : c.exclude === undefined
      ? c.outline
      : rect(F, u0 + l * 0.24, u1 - l * 0.1, v0 + d * 0.14, v1 - d * 0.18);
  const roofBottom = compact ? v0 : v0 + d * 0.07;
  const roofTop = compact ? v1 : v1 - d * 0.07;
  const west = u0 + l * (compact ? 0 : 0.15),
    east = u1 - l * (compact ? 0 : 0.06);
  extrude(out, 'stone', body, c.bottom, c.base + 0.19, C.foundation);
  extrude(out, 'stone', body, c.base + 0.189, y, C.stone);
  keyedRoof(out, c, F, y, west, east, roofBottom, roofTop, level);
  const r = Math.min(l, d) * c.radius;
  cupola(out, c, F, uc + l * 0.043, vc, y + c.roof * 0.81, c.dome, r, level, true);
  if (c.domeLayout === 'five') {
    for (const u of [uc - l * 0.245, uc + l * 0.229])
      for (const v of [vc - d * 0.23, vc + d * 0.228])
        cupola(out, c, F, u, v, y + c.roof * 0.38, c.dome, r * 0.65, level, false);
  }
  const e = u1 - l * 0.071,
    h = c.eave * 0.66;
  if (c.apses === 1) apse(out, F, e, vc, c.base, h, Math.min(2.4, d * 0.25), level);
  if (c.apses > 1) {
    apse(out, F, e, vc, c.base, h, Math.min(2.3, d * 0.2), level);
    for (const side of c.apses === 3 ? [-1, 1] : [1])
      apse(
        out,
        F,
        e - 0.29,
        vc + side * d * 0.285,
        c.base,
        h * 0.72,
        Math.min(1.29, d * 0.128),
        level,
      );
  }
  if (c.porch) {
    const zp = v0 - d * 0.037,
      uu = u0 + l * 0.16,
      length = l * 0.7;
    const side = facade(at(F, uu + length, zp), [-F.along[0], -F.along[1]]);
    const pf = c.base + 0.16,
      height = c.name === 'Pantanassa' ? 4.4 : 4.65;
    arcade(out, side, c.name === 'Pantanassa' ? 4 : 3, length, pf, pf + height, 0.47, level);
    const pp = rect(F, uu, uu + length, zp - 0.15, zp + d * 0.155);
    const roofH = pf + height + 0.12;
    extrude(out, 'dress', pp, pf + height - 0.08, roofH, C.dress);
    quadRoof(out, pp, roofH, 0.81, C.tile, level);
  }
  if (c.belfry) {
    const side = Math.min(4.05, Math.min(l, d) * 0.35);
    const u = c.belfry === 'south' ? u0 + l * 0.12 : u0 + l * 0.17,
      v = c.belfry === 'south' ? v1 - side * 0.57 : v0 - side * 0.22;
    bellTower(out, c, F, u, v, side, level);
  }
  if (level === 0) return;
  for (const f of faces(body)) {
    if (f.length < 1.34) continue;
    const n = Math.max(1, Math.round(f.length / (c.trim ? 2.5 : 3.85)));
    for (let i = 1; i <= n; i++)
      window(
        out,
        f,
        (i * f.length) / (n + 1),
        c.base + c.eave * 0.44,
        Math.min(0.67, f.length * 0.17),
        Math.min(1.56, c.eave * 0.3),
        level,
        { brick: true },
      );
  }
  if (level >= 2) {
    for (const band of [y - 0.31, y - 0.13])
      ribbon(
        out,
        c.trim ? 'brick' : 'dress',
        body,
        band,
        band + 0.077,
        c.trim ? C.brick : C.mortar,
        { inset: 0.015, minLength: 1.07 },
      );
  }
}

function house(out, b, level) {
  const { outline: r, base, bottom, height, rise } = b;
  const y = base + height;
  extrude(out, 'stone', r, bottom, y, C.stone);
  if (r.length === 4) quadRoof(out, r, y, rise, C.tileMuted, level);
  else polygonRoof(out, r, y, rise, C.tileMuted);
  if (level >= 1) {
    for (const f of faces(r)) {
      if (f.length < 2.19) continue;
      const n = Math.max(1, Math.round(f.length / 3.6));
      const rows = height > 6.3 ? [0.32, 0.67] : [0.54];
      for (let i = 1; i <= n; i++)
        for (const t of rows)
          window(
            out,
            f,
            (i * f.length) / (n + 1),
            base + height * t,
            Math.min(0.8, f.length * 0.15),
            Math.min(1.35, height * 0.22),
            level,
            { flat: t === 0.32 },
          );
    }
  }
}

function palaceArcade(out, p, level, hall = p.hall) {
  const hallFace = wallFace(hall[3], hall[2]);
  const len = hallFace.length;
  const galleryDepth = 2.72,
    first = p.base + 4.64,
    second = p.base + 8.43;
  const ax = facade(at(hallFace, 0.33, galleryDepth), hallFace.along);
  const gallery = rect(hallFace, 0.32, len - 0.38, 0.03, galleryDepth + 0.22);
  arcade(out, ax, 8, len - 0.71, p.base + 0.05, first, 0.71, level, 0.72);
  extrude(out, 'dress', gallery, first, first + 0.19, C.dress);
  arcade(out, ax, 8, len - 0.71, first + 0.24, second, 0.55, level, 0.73);
  extrude(out, 'dress', gallery, second - 0.01, second + 0.23, C.dress);
  for (const u of [0.3, len - 0.51])
    fbox(out, 'stone', hallFace, u, u + 0.27, p.bottom, second, 0.11, galleryDepth, C.stone);
}

function palaceCourt(out, p) {
  const y = p.base + 0.12;
  const ring = outwardRing(p.forecourtCut);
  cap(out, 'pave', ring, y, C.pave);
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [a, b] = ring[(i + 1) % ring.length];
    const grade = (pt) => Math.min(y - 0.7, p.forecourtGrades[p.forecourtCut.indexOf(pt)] - 0.56);
    quad4(
      out,
      'stone',
      [x, grade(ring[i]), z],
      [a, grade(ring[(i + 1) % ring.length]), b],
      [a, y, b],
      [x, y, z],
      C.foundation,
    );
  }
}

function palace(out, p, level) {
  const y = p.base + 14.23;
  const hall = p.hall,
    hallFace = wallFace(hall[3], hall[2]);
  const len = hallFace.length;
  extrude(out, 'stone', hall, p.bottom, y, C.stone);
  quadRoof(out, hall, y, 3.88, C.tileMuted, level);
  const short = p.shortWing,
    ys = p.base + 11.35;
  extrude(out, 'stone', short, p.bottom, ys, C.stone);
  polygonRoof(out, p.shortRoof, ys + 0.05, 1.78, C.tileMuted);
  const tower = p.tower,
    tt = p.base + 15.4;
  extrude(out, 'stone', tower, p.bottom, tt, C.stone);
  quadRoof(out, tower, tt, 1.17, C.tileMuted, level);
  const shell = p.eastShell;
  const sc = mean(shell);
  const hole = shell.map((q) => [lerp(q[0], sc[0], 0.16), lerp(q[1], sc[1], 0.21)]);
  extrude(out, 'stone', shell, p.bottom, p.base + 8.7, C.ruins, { holes: [hole] });
  palaceArcade(out, p, level, hall);
  palaceCourt(out, p);
  if (level >= 1) {
    for (const f of faces(hall)) {
      if (f.length < 5) continue;
      const n = Math.max(2, Math.round(f.length / 4));
      for (let i = 1; i <= n; i++) {
        window(out, f, (i * f.length) / (n + 1), p.base + 9.08, 1.02, 2.11, level, { mullions: 1 });
        if (dist(at(f, f.length * 0.5, 0), at(hallFace, len * 0.5, 0)) > 3)
          window(out, f, (i * f.length) / (n + 1), p.base + 4.08, 0.65, 1.58, level);
      }
    }
    for (const [r, height, bays] of [
      [short, 11.35, 3],
      [tower, 15.4, 3],
      [shell, 8.7, 2],
    ])
      for (const f of faces(r)) {
        if (f.length < 2.26) continue;
        const n = Math.max(1, Math.round(f.length / 4.5));
        for (let i = 1; i <= n; i++)
          for (let j = 1; j <= bays; j++)
            window(
              out,
              f,
              (i * f.length) / (n + 1),
              p.base + (j * height) / (bays + 1) - 0.62,
              Math.min(0.85, f.length * 0.23),
              1.52,
              level,
            );
      }
  }
}

function citadel(out, c, level) {
  curtain(out, c.ramparts, 1.84, level, 2, true);
  for (const [i, court] of c.courts.entries())
    curtain(out, court.edge, i === 1 ? 1.32 : 0.98, level, 10 + i, true);
  if (level === 0) return;
  for (const i of [5, 16, 30, 44]) {
    const p = c.ramparts[Math.min(i, c.ramparts.length - 1)],
      next = c.ramparts[(i + 1) % c.ramparts.length];
    const f = wallFace(p.slice(0, 2), next.slice(0, 2));
    const t = rect(f, -0.68, 1.81, -1.34, 0.64);
    const inner = rect(f, -0.25, 1.38, -0.99, 0.25);
    extrude(out, 'stone', t, p[2] - 1.31, p[2] + p[3] + 0.71, C.ruins, { holes: [inner] });
  }
}

function gate(out, g, level) {
  const F = facade(g.center, g.axis);
  const f = facade(at(F, -g.width / 2, g.depth / 2), g.axis);
  archWall(
    out,
    f,
    g.base,
    g.base + g.height,
    g.width,
    g.depth,
    g.width / 2,
    g.opening,
    Math.min(g.height - 0.77, g.opening + 1.13),
    level,
    g.bottom,
  );
  fbox(
    out,
    'dress',
    f,
    -0.12,
    g.width + 0.12,
    g.base + g.height,
    g.base + g.height + 0.16,
    -g.depth - 0.09,
    0.09,
    C.dress,
  );
  if (level >= 1 && g.name === 'Lower Gate')
    window(out, f, g.width / 2, g.base + g.height - 0.9, 0.47, 0.57, level);
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  palace(out, site.palace, level);
  citadel(out, site.castle, level);
  for (const c of site.churches) church(out, c, level);
  for (const b of site.houseRows) house(out, b, level);
  for (const b of site.roofless) {
    curtain(
      out,
      b.outline.map(([x, z], i) => [x, z, b.base, b.height - (i % 4) * 0.24]),
      0.72,
      level,
      b.way % 5,
      true,
    );
  }
  for (const g of site.gates) gate(out, g, level);
  for (const w of site.walls)
    for (const edge of w.opening?.segments ?? [w.edge])
      curtain(out, edge, w.width, w.width >= 1 ? level : level === 2 ? 1 : level, w.way % 7);
  for (let i = 0; i < site.trace.length; i++) {
    const t = site.trace[i];
    curtain(out, t.edge, 0.58, level === 2 ? 1 : level, i, true);
  }
}
export const buildMaster = outward((out) => build(out, 3), { grade: -103 });
function distant(builder, district) {
  const out = withFootprintCaps(builder);
  const p = site.palace;
  const y = p.base + 14.23;
  extrude(out, 'stone', p.hall, p.bottom, y, C.stone);
  quadRoof(out, p.hall, y, 3.88, C.tileMuted, 0);
  extrude(out, 'stone', p.shortWing, p.bottom, p.base + 11.35, C.stone);
  polygonRoof(out, p.shortRoof, p.base + 11.4, 1.78, C.tileMuted);
  extrude(out, 'stone', p.tower, p.bottom, p.base + 15.4, C.stone);
  quadRoof(out, p.tower, p.base + 15.4, 1.17, C.tileMuted, 0);
  palaceCourt(out, p);

  const keep = site.castle.ramparts.filter((_, i) => i % (district ? 2 : 3) === 0);
  curtain(out, keep, 1.84, 0, 2, true);
  curtain(
    out,
    site.castle.courts[1].edge.filter((_, i) => i % 3 === 0),
    1.32,
    0,
    11,
    true,
  );
  for (const c of site.churches) {
    const F = facade(c.center, c.axis);
    const [u0, u1] = c.u;
    const [v0, v1] = c.v;
    const length = u1 - u0;
    const width = v1 - v0;
    const eave = c.base + c.eave;
    const center = at(F, (u0 + u1) / 2 + length * 0.043, (v0 + v1) / 2);
    const radius = Math.min(width, length) * c.radius;
    const drum = eave + c.roof * 0.81 + c.drum;
    const body =
      c.outline.length === 4
        ? c.outline
        : rect(F, u0 + length * 0.18, u1 - length * 0.12, v0 + width * 0.15, v1 - width * 0.15);
    extrude(out, 'stone', body, c.bottom, eave, C.stone);
    quadRoof(out, body, eave, c.roof, C.tileMuted, 0);
    lathe(
      out,
      'stone',
      center,
      [
        [eave + c.roof * 0.63, radius, radius],
        [drum, radius, radius],
      ],
      6,
      C.stone,
      { capTop: false },
    );
    lathe(
      out,
      'tile',
      center,
      [
        [drum, radius * 1.055, radius * 1.055],
        [drum + c.dome * 0.68, radius * 0.68, radius * 0.68],
        [drum + c.dome, 0, 0],
      ],
      6,
      C.tile,
    );
    if (district && c.domeLayout === 'five') {
      const half = radius * 0.63;
      for (const u of [u0 + length * 0.26, u1 - length * 0.27])
        for (const v of [v0 + width * 0.27, v1 - width * 0.27])
          lathe(
            out,
            'tile',
            at(F, u, v),
            [
              [eave + c.roof * 0.41, half, half],
              [eave + c.roof * 0.52 + c.drum * 0.41, half * 0.9, half * 0.9],
              [eave + c.roof * 0.52 + c.drum * 0.62 + c.dome * 0.64, 0, 0],
            ],
            6,
            C.tile,
          );
    }
    if (c.belfry) {
      const side = Math.min(4.05, Math.min(length, width) * 0.35);
      const u = c.belfry === 'south' ? u0 + length * 0.12 : u0 + length * 0.17;
      const v = c.belfry === 'south' ? v1 - side * 0.57 : v0 - side * 0.22;
      const belfry = rect(F, u - side / 2, u + side / 2, v - side / 2, v + side / 2);
      const top = c.base + c.tower;
      extrude(out, 'stone', belfry, c.bottom, top, C.stone);
      if (c.name === 'Pantanassa') quadRoof(out, belfry, top, side * 0.3, C.tile, 0, { hip: true });
    }
  }
  for (const b of site.houseRows)
    if (district || b.way === 304970113 || b.way === 1276111931) house(out, b, 0);
  if (district) {
    palaceArcade(out, p, 0);
    for (const g of site.gates) gate(out, g, 0);
    for (const w of site.walls) {
      for (const path of w.opening?.segments ?? [w.edge]) {
        const edge = path.filter((_, i) => i % 2 === 0 || i === path.length - 1);
        curtain(out, path.length > 4 ? edge : path, w.width, 0, w.way % 7);
      }
    }
    for (const b of site.roofless)
      curtain(
        out,
        b.outline.map(([x, z]) => [x, z, b.base, b.height]),
        0.72,
        0,
        b.way % 5,
        true,
      );
  }
}
export const buildSkyline = outward((out) => distant(out, false), { grade: -103, maxTriangles: 1000 });
export const buildDistrict = outward((out) => distant(out, true), { grade: -103, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -103, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -103 });
