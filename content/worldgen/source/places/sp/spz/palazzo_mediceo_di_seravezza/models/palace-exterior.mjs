import { clipRingToRect } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.87 },
  glass: { slot: 'trim', graph: 'metal_painted', metalness: 0.12, roughness: 0.55 },
  paving: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
};
const colors = {
  wall: rgb('e8dfd0'),
  court: rgb('e1d0b7'),
  plinth: rgb('a69e90'),
  stone: rgb('a6a39e'),
  light: rgb('cac5bc'),
  tile: rgb('a56953'),
  darkTile: rgb('96624d'),
  shade: rgb('352c25'),
  wood: rgb('6c472e'),
  glass: rgb('464c4d'),
  shutter: rgb('686d65'),
  iron: rgb('414242'),
  paving: rgb('b5ab99'),
};
const mix = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const point = ([u, v]) => [
  u * site.right[0] + v * site.front[0],
  u * site.right[1] + v * site.front[1],
];
const uv = ([x, z]) => [
  x * site.right[0] + z * site.right[1],
  x * site.front[0] + z * site.front[1],
];
const P = (u, y, v) => {
  const [x, z] = point([u, v]);
  return [x, y, z];
};
const footprint = outwardRing(site.rawOutline);
const westStart = footprint.findIndex(
  (p) => Math.hypot(...uv(p).map((v, i) => v - site.westFace[0][i])) < 0.001,
);
const aligned = [...footprint.slice(westStart), ...footprint.slice(0, westStart)];
const outer = [...aligned.slice(0, 2), ...site.westBay.map(point), ...aligned.slice(3)];
const inner = outwardRing(site.courtyard).reverse();
const eave = 13.45,
  towerEave = 14.96,
  threshold = 0.1;
const [doorU, doorV] = [site.doorU, site.doorV];
const towerRear = 12.65;
const westNorth = site.westBay[0][0],
  westSouth = site.westBay[1][0];
const [courtMinU, courtMaxU] = site.courtBounds[0];
const [courtMinV, courtMaxV] = site.courtBounds[1];
const courtFloor = 0.37;
const face = (out, slot, F, l, r, y0, y1, color, d = 0) => {
  if (r - l < 0.006 || y1 - y0 < 0.006) return;
  quad4(out, slot, F.P(l, y0, d), F.P(r, y0, d), F.P(r, y1, d), F.P(l, y1, d), color);
};
const pairs = (ring) => ring.map((a, i) => [a, ring[(i + 1) % ring.length]]);
const projection = (F, p) => (p[0] - F.origin[0]) * F.along[0] + (p[1] - F.origin[1]) * F.along[1];

function archOpening(out, F, u, half, y0, spring, top, l, r, lod, color) {
  const curve = roundArch(half, [5, 8, 11, 15][lod]);
  face(out, 'wall', F, l, u - half, site.base, top, color);
  face(out, 'wall', F, u + half, r, site.base, top, color);
  face(out, 'stone', F, u - half, u + half, site.base, y0, colors.plinth);
  for (let i = 1; i < curve.length; i++) {
    const [a, h0] = curve[i - 1],
      [b, h1] = curve[i];
    quad4(
      out,
      'wall',
      F.P(u + a, spring + h0),
      F.P(u + b, spring + h1),
      F.P(u + b, top),
      F.P(u + a, top),
      color,
    );
    quad4(
      out,
      'stone',
      F.P(u + b, spring + h1),
      F.P(u + a, spring + h0),
      F.P(u + a, spring + h0, -0.44),
      F.P(u + b, spring + h1, -0.44),
      colors.stone,
    );
  }
  for (const s of [-1, 1]) {
    const a = F.P(u + s * half, y0),
      b = F.P(u + s * half, spring),
      c = F.P(u + s * half, spring, -0.44),
      d = F.P(u + s * half, y0, -0.44);
    if (s < 0) quad4(out, 'stone', a, d, c, b, colors.stone);
    else quad4(out, 'stone', a, b, c, d, colors.stone);
  }
}

function surround(out, F, u, half, y, spring, lod) {
  const seg = [5, 7, 11, 13][lod];
  const outer = roundArch(half + 0.4, seg),
    inner = roundArch(half + 0.035, seg);
  for (let i = 0; i < seg; i++) {
    const q = (ring, t) => blend(ring[i], ring[i + 1], t);
    const positions = [q(inner, 0.025), q(inner, 0.975), q(outer, 0.975), q(outer, 0.025)].map(
      ([x, z]) => F.P(u + x, spring + z, 0.14),
    );
    const color =
      i === Math.floor(seg / 2)
        ? colors.light
        : i % 2
          ? blend(colors.light, colors.stone, 0.7)
          : colors.stone;
    quad4(out, 'stone', ...positions, color);
  }
  const blocks = lod === 0 ? 2 : 5;
  for (const s of [-1, 1])
    for (let i = 0; i < blocks; i++) {
      const [a, b] = [u + s * (half + 0.035), u + s * (half + 0.4)].sort((x, z) => x - z);
      const lo = mix(y, spring, i / blocks),
        hi = mix(y, spring, (i + 1) / blocks) - 0.012;
      fbox(out, 'stone', F, a, b, lo, hi, 0.01, 0.13, i % 2 ? colors.stone : colors.light);
    }
}

function windowAt(out, F, u, base, h, w, lod, detail = true) {
  const halfway = w / 2;
  if (lod < 2) {
    face(
      out,
      'stone',
      F,
      u - halfway - 0.13,
      u + halfway + 0.13,
      base - 0.13,
      base + h + 0.13,
      colors.stone,
      0.018,
    );
    face(out, 'glass', F, u - halfway, u + halfway, base, base + h, colors.glass, 0.031);
    if (lod === 1) {
      face(out, 'timber', F, u - 0.048, u + 0.048, base, base + h, colors.shutter, 0.042);
      if (detail)
        face(
          out,
          'stone',
          F,
          u - halfway - 0.23,
          u + halfway + 0.23,
          base + h + 0.1,
          base + h + 0.24,
          colors.light,
          0.105,
        );
    }
    return;
  }
  opening(out, F, u, base, w, h, {
    glassSlot: 'glass',
    frameSlot: 'stone',
    glass: colors.glass,
    frame: colors.stone,
    frameWidth: 0.13,
    frameDepth: 0.11,
    mullions: lod > 0 ? 1 : 0,
    transoms: lod > 1 && h > 1.05 ? 1 : 0,
    mullionColor: colors.shutter,
    d: 0.028,
  });
  if (detail && lod > 0)
    fbox(
      out,
      'stone',
      F,
      u - halfway - 0.26,
      u + halfway + 0.26,
      base + h + 0.1,
      base + h + 0.22,
      0,
      0.24,
      colors.light,
    );
  if (detail && lod > 1)
    for (const sign of [-1, 1]) {
      const q = u + sign * (halfway - 0.115);
      fbox(
        out,
        'timber',
        F,
        q - 0.11,
        q + 0.11,
        base + 0.12,
        base + h - 0.1,
        0.04,
        0.09,
        colors.shutter,
      );
    }
}

function splitTier(a, b) {
  const av = uv(a)[1],
    bv = uv(b)[1];
  const t = (towerRear - av) / (bv - av);
  return t > 0.015 && t < 0.985 ? [a, blend(a, b, t), b] : [a, b];
}
function eaveAt(p) {
  const [u, v] = uv(p);
  return v > towerRear - 0.01 && (u < westNorth + 0.01 || u > westSouth - 0.01) ? towerEave : eave;
}

function outside(out, lod) {
  let portal;
  for (const [a, b] of pairs(outer)) {
    const ua = uv(a),
      ub = uv(b);
    const westCenter =
      Math.abs(ua[1] - doorV) < 0.06 &&
      Math.abs(ub[1] - doorV) < 0.06 &&
      Math.abs(ua[0] - ub[0]) > 9;
    if (westCenter) {
      const F = wallFace(a, b),
        u = projection(F, point([doorU, doorV]));
      archOpening(out, F, u, 1.01, threshold, 2.57, eave, 0, F.length, lod, colors.wall);
      surround(out, F, u, 1.01, threshold, 2.57, lod);
      portal = { F, u };
      for (const t of [0.23, 0.77]) {
        windowAt(out, F, F.length * t, 7.42, 1.68, 1.38, lod);
        windowAt(out, F, F.length * t, 11.5, 1.21, 1.24, lod, false);
      }
      for (const [ya, yb, d] of [
        [5.4, 5.59, 0.26],
        [5.82, 5.99, 0.32],
        [6.19, 6.39, 0.2],
      ])
        fbox(out, 'stone', F, 0, F.length, ya, yb, -0.05, d, colors.light);
      for (let i = 1; i < 12; i++)
        fbox(
          out,
          'stone',
          F,
          (F.length * i) / 12 - 0.09,
          (F.length * i) / 12 + 0.09,
          5.57,
          5.87,
          0,
          0.22,
          colors.stone,
        );
      continue;
    }
    const eastCenter =
      Math.abs(ua[1] - site.eastV) < 0.18 &&
      Math.abs(ub[1] - site.eastV) < 0.18 &&
      Math.abs(ua[0] - ub[0]) > 16;
    if (eastCenter) {
      const F = wallFace(a, b),
        u = projection(F, point([site.eastU, site.eastV]));
      const y = site.eastStep;
      face(out, 'wall', F, 0, F.length, site.base, eave, colors.wall);
      fbox(out, 'stone', F, u - 1.15, u + 1.15, y, y + 2.55, 0, 0.11, colors.light);
      fbox(out, 'timber', F, u - 0.9, u + 0.9, y + 0.015, y + 2.24, 0.112, 0.138, colors.shade);
      fbox(out, 'stone', F, u - 0.61, u + 0.61, y + 2.69, y + 3.07, 0, 0.13, colors.light);
      if (lod > 0) {
        face(out, 'glass', F, u - 0.015, u + 0.015, y + 0.06, y + 2.16, colors.iron, 0.148);
        for (const side of [-1, 1]) {
          const mid = u + side * 0.43;
          face(out, 'timber', F, mid - 0.28, mid + 0.28, y + 0.26, y + 1.03, colors.wood, 0.153);
          face(out, 'timber', F, mid - 0.28, mid + 0.28, y + 1.2, y + 2.01, colors.wood, 0.153);
          windowAt(out, F, u + side * 4.2, y + 1.26, 1.26, 1.1, lod, false);
          windowAt(out, F, u + side * 4.2, 7.32, 1.81, 1.41, lod);
          windowAt(out, F, u + side * 4.2, 11.42, 1.1, 1.24, lod, false);
        }
      }
      continue;
    }
    const segments = splitTier(a, b);
    for (let i = 1; i < segments.length; i++) {
      const A = segments[i - 1],
        B = segments[i],
        F = wallFace(A, B),
        top = eaveAt(blend(A, B, 0.5));
      const n =
        top === towerEave && Math.min(ua[1], ub[1]) > 18
          ? 1
          : Math.min(4, Math.max(1, Math.round(F.length / 5.6)));
      face(out, 'wall', F, 0, F.length, site.base, top, colors.wall);
      face(out, 'stone', F, 0, F.length, site.base, 0.17, colors.plinth, 0.035);
      if (F.length > 4.1)
        for (let k = 0; k < n; k++) {
          const u = (F.length * (k + 0.5)) / n;
          for (const [y, h, w] of [
            [2.94, 1.34, 1.12],
            [7.41, 1.97, 1.49],
            [top - 1.93, 1.02, 1.14],
          ])
            windowAt(out, F, u, y, h, w, lod, y < 10);
          if (lod > 1 && k === 0)
            for (let j = 1; j <= 3; j++)
              face(
                out,
                'stone',
                F,
                F.length * 0.13 - 0.05,
                F.length * 0.13 + 0.05,
                1.9 + j * 3,
                2.01 + j * 3,
                colors.iron,
                0.05,
              );
        }
      if (F.length >= 1.25 && (lod > 0 || F.length >= 4.1))
        for (const t of [0, 1]) {
          const blocks = lod === 0 ? 1 : lod === 1 ? 10 : 25;
          for (let k = 0; k < blocks; k++) {
            const width = lod === 0 ? 0.31 : k % 2 ? 0.32 : 0.47;
            const c = k % 3 === 0 ? colors.stone : blend(colors.light, colors.stone, 0.57);
            face(
              out,
              'stone',
              F,
              t * (F.length - width),
              (1 - t) * width + t * F.length,
              mix(0.18, top, k / blocks),
              mix(0.18, top, (k + 1) / blocks) - (lod === 0 ? 0 : 0.016),
              c,
              0.038,
            );
          }
        }
    }
  }
  return portal;
}

function yardAndPassage(out, lod, portal) {
  const archWidth = 1.01;
  const caps = withFootprintCaps(out);
  caps.addCap(
    'paving',
    'palette:#ffffff',
    site.courtyard,
    [],
    () => courtFloor,
    [0, 1, 0],
    (p) => p,
    colors.paving,
  );
  for (const [a, b] of pairs(inner)) {
    const F = wallFace(a, b),
      m = uv(blend(a, b, 0.5));
    if (Math.abs(m[1] - courtMaxV) < 0.32) {
      const u = projection(F, point([doorU, courtMaxV]));
      archOpening(out, F, u, archWidth, courtFloor, 2.57, eave, 0, F.length, lod, colors.court);
      surround(out, F, u, archWidth, courtFloor, 2.57, lod);
    } else {
      face(out, 'wall', F, 0, F.length, site.base, eave, colors.court);
      for (const width of [0.25, 0.75])
        windowAt(out, F, F.length * width, 1.49, 2.46, 1.26, lod, false);
    }
    for (const width of [0.22, 0.5, 0.78]) windowAt(out, F, F.length * width, 6.92, 1.75, 1.3, lod);
    face(out, 'stone', F, 0, F.length, 4.7, 4.89, colors.light, 0.034);
  }
  const passes = [
    [doorU - archWidth - 0.02, courtMaxV],
    [doorU + archWidth + 0.02, courtMaxV],
    [doorU + archWidth + 0.02, doorV],
    [doorU - archWidth - 0.02, doorV],
  ];
  caps.addCap(
    'paving',
    'palette:#ffffff',
    passes.map(point),
    [],
    (p) => mix(courtFloor, threshold, (uv(p)[1] - courtMaxV) / (doorV - courtMaxV)),
    [0, 1, 0],
    (p) => p,
    colors.paving,
  );
  for (const u of [doorU - archWidth, doorU + archWidth]) {
    const side = u < doorU;
    const [a, b] = side ? [courtMaxV, doorV] : [doorV, courtMaxV];
    quad4(
      out,
      'wall',
      P(u, threshold, a),
      P(u, threshold, b),
      P(u, 3.63, b),
      P(u, 3.63, a),
      colors.court,
    );
  }
  caps.addCap(
    'wall',
    'palette:#ffffff',
    passes.map(point),
    [],
    () => 3.63,
    [0, -1, 0],
    (p) => p,
    colors.court,
  );
  const { F, u } = portal;
  fbox(out, 'timber', F, u + 0.67, u + 1.0, threshold, 2.68, -0.19, -0.055, colors.wood);
  if (lod > 0) {
    const shield = [
      [-0.38, 4.66],
      [-0.23, 4.91],
      [0.18, 4.91],
      [0.37, 4.68],
      [0.3, 4.21],
      [0.18, 3.9],
      [0, 3.78],
      [-0.22, 3.94],
      [-0.33, 4.21],
    ].reverse();
    fan(
      out,
      'stone',
      shield.map(([x, y]) => F.P(u + x, y, 0.16)),
      colors.stone,
    );
    fan(
      out,
      'stone',
      shield.map(([x, y]) => F.P(u + x * 0.79, 4.36 + (y - 4.36) * 0.84, 0.24)),
      colors.light,
    );
    for (const [dx, y] of [
      [0, 4.56],
      [-0.17, 4.34],
      [0.17, 4.34],
      [-0.13, 4.12],
      [0.13, 4.12],
      [0, 3.96],
    ]) {
      const points = Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return F.P(u + dx + 0.069 * Math.cos(a), y + 0.065 * Math.sin(a), 0.26);
      });
      fan(out, 'stone', points, colors.stone);
    }
  }
  const well = point([(courtMinU + courtMaxU) / 2, (courtMinV + courtMaxV) / 2]);
  const sides = lod === 0 ? 8 : lod === 1 ? 12 : 18;
  tower(caps, 'stone', well, 1.06, sides, courtFloor, 0.59, colors.stone);
  tower(caps, 'stone', well, 0.88, sides, 0.59, 1.33, colors.plinth);
  tower(caps, 'stone', well, 1.03, sides, 1.33, 1.54, colors.light);
  if (lod > 0) {
    const u = (courtMinU + courtMaxU) / 2,
      v = (courtMinV + courtMaxV) / 2;
    for (const dx of [-0.68, 0.68])
      tower(caps, 'stone', point([u + dx, v]), 0.125, 7, 1.5, 3.3, colors.light);
    const head = wallFace(point([u - 0.83, v - 0.13]), point([u + 0.83, v - 0.13]));
    fbox(out, 'stone', head, 0, head.length, 3.28, 3.45, -0.14, 0.14, colors.light);
  }
}

function slope(out, a, b, c, d, color) {
  if ((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) > 0) [b, d] = [d, b];
  tri(out, 'roof', a, b, c, color);
  tri(out, 'roof', a, c, d, color);
}
function mainRoofSlope(out, a, b, c, d, color) {
  const caps = withFootprintCaps(out);
  // The side eaves stop at the raised west tower walls. Trim only the strips that
  // would extend outside the tower walls below their own eaves.
  const roofAreas = [
    [-22, -15, 22, towerRear],
    [-13.48, towerRear, 14.03, 23],
  ];
  for (const [p, q, r] of [
    [a, b, c],
    [a, c, d],
  ]) {
    const ground = (v) => [v[0], v[2]];
    const [px, pz] = ground(p),
      [qx, qz] = ground(q),
      [rx, rz] = ground(r);
    const den = (qx - px) * (rz - pz) - (qz - pz) * (rx - px);
    if (Math.abs(den) < 0.001) continue;
    const height = ([x, z]) => {
      const u = ((x - px) * (rz - pz) - (z - pz) * (rx - px)) / den;
      const v = ((qx - px) * (z - pz) - (qz - pz) * (x - px)) / den;
      return p[1] + u * (q[1] - p[1]) + v * (r[1] - p[1]);
    };
    const ring = [p, q, r].map((v) => uv(ground(v)));
    for (const rect of roofAreas) {
      const part = clipRingToRect(ring, rect);
      // The cap helper recomputes the geometric normal on the sloped plane.
      if (part.length >= 3)
        caps.addCap(
          'roof',
          'palette:#ffffff',
          part.map(point),
          [],
          height,
          [0, 1, 0],
          (x) => x,
          color,
        );
    }
  }
}
function hip(out, u0, u1, v0, v1, y, rise) {
  const edge = [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ];
  const middle = [(u0 + u1) / 2, (v0 + v1) / 2];
  const top = edge.map((p) => blend(p, middle, 0.82));
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    slope(
      out,
      P(edge[i][0], y, edge[i][1]),
      P(edge[j][0], y, edge[j][1]),
      P(top[j][0], y + rise, top[j][1]),
      P(top[i][0], y + rise, top[i][1]),
      i === 0 ? colors.darkTile : colors.tile,
    );
  }
  slope(out, ...top.map(([u, v]) => P(u, y + rise, v)), colors.tile);
  const under = withFootprintCaps(out);
  under.addCap(
    'timber',
    'palette:#ffffff',
    edge.map(point),
    [],
    () => y - 0.038,
    [0, -1, 0],
    (p) => p,
    colors.shade,
  );
}
function roofs(out, lod) {
  const caps = withFootprintCaps(out),
    [lo, hi] = [courtMinU, courtMaxU];
  caps.addCap(
    'timber',
    'palette:#ffffff',
    outer,
    [inner],
    () => eave - 0.018,
    [0, 1, 0],
    (p) => p,
    colors.shade,
  );
  const edge = [
    [-13.9, -10.04],
    [14.7, -9.72],
    [14.68, doorV + 0.42],
    [-14.2, doorV + 0.41],
  ];
  const room = [
    [lo, courtMinV],
    [hi, courtMinV],
    [hi, courtMaxV],
    [lo, courtMaxV],
  ];
  const pitch = edge.map((p, i) => blend(p, room[i], 0.47));
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const p = (row, n, y) => P(row[n][0], y, row[n][1]);
    mainRoofSlope(
      out,
      p(edge, i, eave),
      p(edge, j, eave),
      p(pitch, j, eave + 1.68),
      p(pitch, i, eave + 1.68),
      i === 1 ? colors.darkTile : colors.tile,
    );
    slope(
      out,
      p(pitch, i, eave + 1.68),
      p(pitch, j, eave + 1.68),
      p(room, j, eave),
      p(room, i, eave),
      i === 3 ? colors.darkTile : colors.tile,
    );
  }
  hip(out, -14.36, westNorth + 0.34, towerRear - 0.26, site.northTower[1] + 0.53, towerEave, 1.59);
  hip(out, westSouth - 0.34, 14.68, towerRear - 0.27, site.southTower[1] + 0.54, towerEave, 1.48);
  hip(out, -16.62, -9.73, -12.77, -8.11, eave + 0.07, 0.95);
  hip(out, 8.18, 16.69, -13.19, -7.0, eave + 0.07, 1.0);
  for (const [a, b] of [
    [-13.48, westNorth],
    [westSouth, 14.11],
  ]) {
    const F = wallFace(point([b, towerRear]), point([a, towerRear]));
    fbox(out, 'wall', F, 0, F.length, eave - 0.06, towerEave, -0.13, 0.14, colors.wall);
  }
  const chimneys = [
    [-8.2, 10.8, 14.6],
    [8.8, 1.5, 14.45],
    [-8.0, -5.5, 14.35],
  ];
  for (const [u, v, b] of chimneys.slice(0, lod === 0 ? 1 : chimneys.length)) {
    const F = wallFace(point([u - 0.38, v]), point([u + 0.38, v]));
    fbox(out, 'stone', F, 0, F.length, b, b + 1.19, -0.34, 0.34, colors.stone);
    if (lod > 0)
      fbox(
        out,
        'roof',
        F,
        -0.09,
        F.length + 0.09,
        b + 1.13,
        b + 1.26,
        -0.42,
        0.42,
        colors.darkTile,
      );
  }
  const bellV = (edge[2][1] + courtMaxV) / 2;
  const bell = wallFace(point([doorU - 0.88, bellV]), point([doorU + 0.88, bellV]));
  const b = 14.68;
  for (const [lo, hi] of [
    [0, 0.35],
    [1.41, 1.76],
  ])
    fbox(out, 'wall', bell, lo, hi, b, b + 1.99, -0.31, 0, colors.wall);
  const arch = roundArch(0.535, [4, 6, 10, 12][lod]);
  for (let i = 1; i < arch.length; i++) {
    const [x0, y0] = arch[i - 1],
      [x1, y1] = arch[i];
    quad4(
      out,
      'stone',
      bell.P(0.88 + x0, b + 1.32 + y0),
      bell.P(0.88 + x1, b + 1.32 + y1),
      bell.P(0.88 + x1, b + 2.02),
      bell.P(0.88 + x0, b + 2.02),
      colors.stone,
    );
    quad4(
      out,
      'stone',
      bell.P(0.88 + x1, b + 1.32 + y1, -0.31),
      bell.P(0.88 + x0, b + 1.32 + y0, -0.31),
      bell.P(0.88 + x0, b + 2.02, -0.31),
      bell.P(0.88 + x1, b + 2.02, -0.31),
      colors.stone,
    );
    quad4(
      out,
      'stone',
      bell.P(0.88 + x1, b + 1.32 + y1),
      bell.P(0.88 + x0, b + 1.32 + y0),
      bell.P(0.88 + x0, b + 1.32 + y0, -0.31),
      bell.P(0.88 + x1, b + 1.32 + y1, -0.31),
      colors.stone,
    );
  }
  fbox(out, 'roof', bell, -0.15, 1.91, b + 2.01, b + 2.15, -0.43, 0.11, colors.tile);
  if (lod > 0)
    tower(caps, 'timber', point([doorU, bellV - 0.19]), 0.245, 8, b + 0.85, b + 1.25, colors.shade);
}
function build(out, lod) {
  const portal = outside(out, lod);
  yardAndPassage(out, lod, portal);
  roofs(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
