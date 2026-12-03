import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  rose: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_copper', roughness: 0.87, metallic: 0.08 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.69 },
};
const C = {
  stone: rgb('ab9477'),
  trim: rgb('c6ad87'),
  rose: rgb('a18265'),
  roof: rgb('656f72'),
  tile: rgb('887366'),
  glass: rgb('4d5251'),
  shade: rgb('736551'),
};
const { origin, axis, cross } = site.frame;
const y = (h) => site.grade + h;
const XZ = ([x, , z]) => [x, z];
const P = (u, d) => [
  origin[0] + u * axis[0] + d * cross[0],
  origin[1] + u * axis[1] + d * cross[1],
];
const wall = (a, b, d) => wallFace(P(a, d), P(b, d));
const faces = (ring) => outwardRing(ring).map((a, i, r) => wallFace(a, r[(i + 1) % r.length]));
const radiusRing = (center, radius, n, angle = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = angle - (i * 2 * Math.PI) / n;
    return [center[0] + Math.cos(a) * radius, center[1] + Math.sin(a) * radius];
  });
function box(out, F, slot, left, right, low, high, near, far) {
  fbox(out, slot, F, left, right, y(low), y(high), near, far, C[slot]);
}
function window(out, F, u, base, width, height, level, slot = 'glass') {
  if (level === 3) {
    opening(out, F, u, y(base), width, height, {
      head: 'pointed',
      glassSlot: slot,
      frameSlot: 'trim',
      glass: C[slot],
      frame: C.trim,
      frameWidth: level === 3 ? 0.155 : 0.105,
      frameDepth: 0.1,
      d: 0.046,
      mullions: 0,
      sill: false,
    });
  } else {
    const h = width * 0.5,
      p = (s, v) => F.P(u + s, y(base + v), 0.044);
    quad4(out, slot, p(-h, 0), p(h, 0), p(h, height - h), p(-h, height - h), C[slot]);
    tri(out, slot, p(-h, height - h), p(h, height - h), p(0, height), C[slot]);
  }
}
function crenellation(out, F, height, level) {
  box(out, F, 'trim', 0, F.length, height - 0.19, height + 0.12, -0.1, 0.17);
  if (level === 0 || F.length < 1.65) return;
  const n = Math.max(1, Math.round(F.length / (level === 1 ? 5.12 : 1.96)));
  for (let i = 0; i < n; i++) {
    const p = ((i + 0.5) * F.length) / n,
      w = Math.min(0.49, (F.length / n) * 0.28);
    box(out, F, 'stone', p - w, p + w, height + 0.11, height + 0.83, -0.21, 0.17);
  }
}
function ringShell(out, mesh, polygons, base, eave, level, upper = false) {
  for (const [ring, ...holes] of polygons) {
    extrude(mesh, 'stone', ring, y(base), y(eave), C.stone, {
      holes,
      topSlot: 'tile',
      topColor: C.tile,
    });
    for (const F of faces(ring)) {
      if (F.length < 0.65) continue;
      if (level !== 0 || (upper && F.length > 9)) crenellation(out, F, eave, level);
      if (level === 0 || F.length < (level === 1 ? 3.0 : 2.34)) continue;
      const n = Math.max(1, Math.round(F.length / (level === 1 ? 7.2 : 4.6)));
      for (let i = 0; i < n; i++) {
        const u = (F.length * (i + 0.5)) / n;
        const low = upper ? base + 3.13 : 2.85;
        window(
          out,
          F,
          u,
          low,
          Math.min(2.01, (F.length / n) * 0.56),
          upper ? 3.83 : 5.36,
          level,
          upper ? 'glass' : 'rose',
        );
        if (!upper && level >= 2) {
          window(out, F, u, 8.32, 0.77, 1.42, level);
          box(
            out,
            F,
            'trim',
            Math.max(0, u - 0.57),
            Math.min(F.length, u + 0.57),
            7.99,
            8.15,
            -0.02,
            0.18,
          );
        }
      }
      if (level >= 2 && !upper)
        for (const height of [0.93, 7.83, 12.07])
          box(out, F, 'trim', 0, F.length, height, height + 0.16, -0.04, 0.16);
    }
  }
}
function cap(out, r, holes, height) {
  const b = new MeshBufferBuilder();
  if (!b.addCap('roof', 'palette:#ffffff', r, holes, height, [0, 1, 0], () => [0, 0], C.tile))
    throw Error('Palermo roof cap could not be triangulated');
  const m = b.finalize();
  for (let i = 0; i < m.indices.length; i += 3) {
    const pts = [0, 1, 2].map((j) =>
      m.positions.slice(3 * m.indices[i + j], 3 * m.indices[i + j] + 3),
    );
    tri(out, 'tile', ...pts, C.tile);
  }
}
function dome(out, mesh, level) {
  const { dome: c, domeRing: r } = site;
  const ring = level === 0 ? radiusRing(c, 9.3, 10) : r;
  extrude(mesh, 'stone', ring, y(24.69), y(36.04), C.stone);
  for (const f of faces(ring)) {
    if (f.length < 1.3) continue;
    const u = f.length * 0.5;
    if (level > 0) {
      box(out, f, 'trim', 0, f.length, 34.95, 35.32, -0.07, 0.22);
      window(out, f, u, 28.27, Math.min(1.37, f.length * 0.59), 4.96, level);
    }
    if (level >= 2) box(out, f, 'trim', 0.07, 0.3, 25.95, 35.22, -0.12, 0.18);
  }
  const S = level === 0 ? 10 : level === 1 ? 16 : 24;
  const domeProfile = [
    [35.83, 9.19],
    [36.28, 9.07],
    [37.86, 8.93],
    [39.74, 8.33],
    [41.44, 7.38],
    [43.56, 5.96],
    [45.17, 4.32],
    [46.17, 2.9],
    [46.72, 1.79],
  ];
  lathe(
    out,
    'roof',
    c,
    domeProfile.filter((_, i) => level > 0 || i % 2 === 0).map(([h, r]) => [y(h), r, r]),
    S,
    C.roof,
  );
  lathe(
    out,
    'trim',
    c,
    [
      [y(46.65), 1.83, 1.83],
      [y(49.67), 1.31, 1.31],
      [y(50.1), 0.875, 0.875],
    ],
    S,
    C.trim,
  );
  lathe(
    out,
    'roof',
    c,
    [
      [y(50.1), 0.875, 0.875],
      [y(51.35), 0.245, 0.245],
      [y(51.72), 0.035, 0.035],
    ],
    S,
    C.roof,
  );
  if (level < 2) return;
  const pin = (a, r, h) => [c[0] + Math.cos(a) * r, y(h), c[1] + Math.sin(a) * r];
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    for (let j = 1; j < domeProfile.length; j++) {
      const [h, r] = domeProfile[j - 1],
        [k, s] = domeProfile[j];
      quad4(
        out,
        'trim',
        pin(a + 0.009, r + 0.066, h),
        pin(a - 0.009, r + 0.066, h),
        pin(a - 0.009, s + 0.066, k),
        pin(a + 0.009, s + 0.066, k),
        C.shade,
      );
    }
  }
}

function arches(out, F, span, centers, bottom, spring, top, depth, level) {
  const [a, b] = span,
    [back, front] = depth;
  let previous = a;
  for (const { u, w } of centers) {
    box(out, F, 'stone', previous, u - w, bottom, top, back, front);
    previous = u + w;
    const curve = pointedArch(w, top - spring - 0.43, level === 0 ? 3 : level === 1 ? 5 : 8);
    for (let i = 1; i < curve.length; i++) {
      const [x, h] = curve[i - 1],
        [z, k] = curve[i];
      const p = (u, h, d) => F.P(u, y(h), d);
      const A = p(u + x, spring + h, front),
        B = p(u + z, spring + k, front),
        C0 = p(u + z, spring + k, back),
        D = p(u + x, spring + h, back);
      quad4(out, 'stone', A, B, p(u + z, top, front), p(u + x, top, front), C.stone);
      quad4(out, 'stone', C0, D, p(u + x, top, back), p(u + z, top, back), C.stone);
      quad4(out, 'trim', D, C0, B, A, C.trim);
      if (level >= 2)
        quad4(
          out,
          'trim',
          p(u + x, spring + h, front + 0.038),
          p(u + z, spring + k, front + 0.038),
          p(u + z, spring + k + 0.25, front + 0.038),
          p(u + x, spring + h + 0.25, front + 0.038),
          C.trim,
        );
    }
  }
  box(out, F, 'stone', previous, b, bottom, top, back, front);
}
function porch(out, level) {
  const F = wall(11.95, 31.31, 46.82),
    L = F.length;
  arches(
    out,
    F,
    [0, L],
    [0.18, 0.5, 0.82].map((p, i) => ({ u: L * p, w: i === 1 ? 2.47 : 2.2 })),
    0.13,
    5.32,
    10.65,
    [-3.24, 0.82],
    level,
  );
  const a = F.P(0, y(10.62), 0.88),
    b = F.P(L, y(10.62), 0.88),
    c = F.P(L * 0.5, y(15.18), 0.88);
  tri(out, 'trim', a, b, c, C.trim);
  const A = F.P(0, y(10.62), -3.24),
    B = F.P(L, y(10.62), -3.24),
    K = F.P(L * 0.5, y(15.18), -3.24);
  quad4(out, 'tile', a, c, K, A, C.tile);
  quad4(out, 'tile', c, b, B, K, C.tile);
  if (level >= 1) {
    const face = wallFace(XZ(F.P(0, 0, 0.93)), XZ(F.P(L, 0, 0.93)));
    window(out, face, L * 0.5, 11.0, 1.83, 2.74, level, 'rose');
  }
}

function turret(out, mesh, p, width, shaft, top, level, square = false, base = 0.07) {
  const n = square ? 4 : 8;
  const angle = Math.atan2(axis[1], axis[0]) + Math.PI / n;
  const r = radiusRing(p, width, n, angle);
  extrude(mesh, 'stone', r, y(base), y(shaft), C.stone);
  if (level > 0)
    for (const F of faces(r)) {
      if (F.length < 1.3) continue;
      window(out, F, F.length * 0.5, shaft - 5.32, F.length * 0.47, 3.69, level);
      if (level >= 2) box(out, F, 'trim', 0, F.length, shaft - 0.64, shaft - 0.41, -0.035, 0.16);
    }
  const rise = top - shaft;
  lathe(
    out,
    'trim',
    p,
    [
      [y(shaft - 0.07), width * 1.05, width * 1.05],
      [y(shaft + 0.57), width, width],
      [y(shaft + rise * 0.57), width * 0.48, width * 0.48],
      [y(top), 0.033, 0.033],
    ],
    n,
    C.trim,
    { rotation: angle },
  );
}
function westCampanile(out, mesh, level) {
  const ring = site.westTower,
    c = ring.reduce(([x, z], [a, b]) => [x + a / ring.length, z + b / ring.length], [0, 0]);
  extrude(mesh, 'stone', ring, site.foundation, y(15.2), C.stone);
  turret(out, mesh, c, 5.55, 41.42, 54.75, 0, true, 10.6);
  if (level >= 1)
    for (const F of faces(radiusRing(c, 5.55, 4, Math.atan2(axis[1], axis[0]) + Math.PI / 4))) {
      for (const height of [15.22, 23.6, 32.14, 40.82])
        box(out, F, 'trim', 0, F.length, height, height + 0.22, -0.08, 0.19);
      for (const base of [25.08, 33.5])
        for (const q of [0.29, 0.71]) window(out, F, F.length * q, base, 1.22, 4.48, level);
      const middle = F.length * 0.5,
        h = 19.96;
      for (const [r, d, slot] of [
        [1.61, 0.04, 'trim'],
        [1.38, 0.056, 'glass'],
      ]) {
        const N = level < 3 ? 10 : 20;
        fan(
          out,
          slot,
          Array.from({ length: N }, (_, i) => {
            const a = (Math.PI * 2 * i) / N;
            return F.P(middle + r * Math.cos(a), y(h + r * Math.sin(a)), d);
          }),
          C[slot],
        );
      }
      if (level >= 2)
        box(out, F, 'trim', middle - 0.028, middle + 0.028, h - 0.14, h + 1.03, 0.064, 0.068);
    }
  if (level >= 1)
    for (const [dx, dz] of [
      [-3.15, -3.15],
      [-3.15, 3.15],
      [3.15, -3.15],
      [3.15, 3.15],
    ])
      turret(out, mesh, [c[0] + dx, c[1] + dz], 0.81, 41.74, 45.41, level, false, 35.1);
  for (const d of [12.08, 24.69]) {
    const F = wall(-16.0, -2.92, d);
    arches(
      out,
      F,
      [0, F.length],
      [{ u: F.length * 0.5, w: F.length * 0.37 }],
      0.19,
      5.11,
      10.47,
      [-0.64, 0.64],
      level,
    );
  }
}
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  ringShell(out, mesh, site.base, site.foundation - site.grade, 13.34, level);
  ringShell(out, mesh, site.nave, 13.29, 23.98, level, true);
  const distanceFromRidge = ([x, z]) =>
    Math.abs((x - origin[0]) * cross[0] + (z - origin[1]) * cross[1] - 18.87);
  const height = (p) => y(23.98 + 3.83 * Math.max(0, 1 - distanceFromRidge(p) / 9.57));
  for (const [ring, ...holes] of site.roof) {
    cap(out, ring, holes, height);
    for (const F of faces(ring)) {
      const a = F.P(0, y(23.98), 0),
        b = F.P(F.length, y(23.98), 0);
      const aRoof = XZ(a),
        bRoof = XZ(b);
      if (distanceFromRidge(aRoof) < 0.002 && distanceFromRidge(bRoof) < 0.002) continue;
      const ah = height(aRoof),
        bh = height(bRoof);
      const c = [b[0], bh, b[2]],
        d = [a[0], ah, a[2]];
      const left = ah - a[1] > 0.001,
        right = bh - b[1] > 0.001;
      if (left && right) quad4(out, 'stone', a, b, c, d, C.stone);
      else if (left || right) tri(out, 'stone', a, b, left ? d : c, C.stone);
    }
  }
  dome(out, mesh, level);
  porch(out, level);
  westCampanile(out, mesh, level);
  for (const [u, d, r, H, crest] of [
    [1.07, 1.24, 2.11, 30.4, 39.38],
    [0.89, 29.3, 2.72, 33.18, 41.62],
    [79.08, 5.95, 2.03, 28.65, 36.82],
    [98.76, 40.8, 2.51, 30.93, 41.26],
  ]) {
    turret(out, mesh, P(u, d), r, H, crest, level, true, 12.9);
  }
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
