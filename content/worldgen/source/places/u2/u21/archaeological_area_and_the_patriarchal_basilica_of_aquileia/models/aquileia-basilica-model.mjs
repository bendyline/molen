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
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.95 },
  foundation: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.87 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};
const C = {
  rubble: rgb('b5aa98'),
  stone: rgb('c0b9a9'),
  trim: rgb('cbc1ae'),
  beige: rgb('a59b85'),
  mortar: rgb('9d9586'),
  roof: rgb('a47e67'),
  roof2: rgb('9b7461'),
  metal: rgb('676a69'),
  glass: rgb('5c6562'),
  dark: rgb('5b554b'),
};

const F = facade(site.origin, site.axis),
  g = site.grade;
const xz = ([x, , z]) => [x, z];
const P = (u, v) => xz(F.P(u, 0, v));
const box = (out, slot, f, [a, b, c, d], y, Y, color, options) =>
  fbox(out, slot, f, a, b, y, Y, c, d, color, options);
const ring = (f, w, d) =>
  [
    [-w, d],
    [w, d],
    [w, -d],
    [-w, -d],
  ].map(([u, v]) => xz(f.P(u, 0, v)));
const faces = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
const roof = (out, a, b, width, eave, high, color = C.roof) =>
  gableRoof(out, 'tile', P(...a), P(...b), width, g + eave, g + high, color, {
    overhang: 0.24,
    endSlot: 'rubble',
    endColor: C.rubble,
  });

function lancet(out, f, u, y, w, height, level) {
  opening(out, f, u, y, w, height, {
    head: 'round',
    glassSlot: 'glass',
    glass: C.glass,
    frame: C.trim,
    frameSlot: 'trim',
    frameWidth: 0.13,
    frameDepth: 0.11,
    mullions: level >= 2 ? 1 : 0,
    transoms: level === 3 ? 2 : 0,
    sill: true,
  });
}

function archWall(out, f, centers, radius, low, spring, top, depth, level) {
  const sorted = [0, ...centers.flatMap((u) => [u - radius, u + radius]), f.length];
  for (let i = 0; i < sorted.length; i += 2)
    fbox(out, 'stone', f, sorted[i], sorted[i + 1], low, top, -depth, 0, C.stone);
  for (const u of centers) {
    const arc = roundArch(radius, [4, 6, 10, 14][level]);
    for (let i = 1; i < arc.length; i++) {
      const [a, y] = arc[i - 1],
        [b, Y] = arc[i],
        U = u + a,
        V = u + b;
      quad4(
        out,
        'stone',
        f.P(U, spring + y),
        f.P(V, spring + Y),
        f.P(V, top),
        f.P(U, top),
        C.stone,
      );
      quad4(
        out,
        'stone',
        f.P(V, spring + Y, -depth),
        f.P(U, spring + y, -depth),
        f.P(U, top, -depth),
        f.P(V, top, -depth),
        C.beige,
      );
      quad4(
        out,
        'trim',
        f.P(V, spring + Y),
        f.P(U, spring + y),
        f.P(U, spring + y, -depth),
        f.P(V, spring + Y, -depth),
        C.trim,
      );
    }
  }
}

function pavingSteps(out, f, a, b, base, top, d0, d1, level) {
  const n = level < 2 ? 3 : 6;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    box(
      out,
      'foundation',
      f,
      [a, b, d0, d0 + (d1 - d0) * (1 - t)],
      base,
      base + ((top - base) * (i + 1)) / n,
      C.mortar,
    );
  }
}

function curvedApse(out, r, cap, level) {
  extrude(withFootprintCaps(out), 'rubble', r, g + 8.22, g + cap, C.rubble);
  const row = outwardRing(r),
    p = row.reduce((a, b) => a.map((v, i) => v + b[i] / row.length), [0, 0]);
  for (let i = 0; i < row.length; i++) {
    const a = row[i],
      b = row[(i + 1) % row.length];
    tri(
      out,
      'tile',
      [a[0], g + cap, a[1]],
      [b[0], g + cap, b[1]],
      [p[0], g + cap + 2.12, p[1]],
      C.roof2,
    );
  }
  if (level >= 1) {
    const candidates = faces(r)
      .filter((f) => f.length > 1.85)
      .slice(1, 4);
    for (const f of candidates) lancet(out, f, f.length * 0.53, g + 4.33, 0.57, 2.28, level);
  }
}

function basilica(out, level) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'foundation', site.outline, site.foundation, g + 0.47, C.mortar);
  extrude(mesh, 'rubble', site.outline, g + 0.44, g + 8.42, C.rubble);
  box(out, 'rubble', F, [-0.71, 59.26, 8.77, 24.47], g + 8.1, g + 15.29, C.rubble);
  roof(out, [-0.71, 16.62], [59.32, 16.62], 15.7, 15.29, 23.02);
  const sheet = (a, b, c, d, low, high, color) =>
    quad4(
      out,
      'tile',
      F.P(a, g + low, c),
      F.P(b, g + low, c),
      F.P(b, g + high, d),
      F.P(a, g + high, d),
      color,
    );
  sheet(-0.76, 41.23, 33.65, 24.37, 8.42, 12.61, C.roof2);
  sheet(41.08, -0.76, -0.19, 9.01, 8.43, 12.08, C.roof);
  box(out, 'rubble', F, [39.68, 58.97, -6.03, 40.12], g + 8.12, g + 13.05, C.rubble);
  roof(out, [49.33, -6.09], [49.33, 40.2], 19.31, 13.05, 20.66, C.roof2);
  box(out, 'rubble', F, [45.99, 61.18, 39.94, 55.86], g + 8.14, g + 10.66, C.rubble);
  roof(out, [53.58, 39.99], [53.58, 56.11], 15.18, 10.65, 16.02);
  box(out, 'rubble', F, [58.95, 65.91, 9.48, 23.39], g + 8.14, g + 12.35, C.rubble);
  roof(out, [58.93, 16.45], [65.95, 16.45], 13.93, 12.35, 17.38);
  curvedApse(out, site.apseNorth, 9.61, level);
  curvedApse(out, site.apseSouth, 9.24, level);
  const W = facade(P(-0.752, 16.63), F.normal),
    roseY = g + 17.6;
  if (level === 0) return;
  const n = level === 1 ? 9 : 22;
  fan(
    out,
    'glass',
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return W.P(1.3 * Math.cos(a), roseY + 1.3 * Math.sin(a), 0.033);
    }),
    C.dark,
  );
  for (const u of [-1.01, 1.02]) lancet(out, W, u, g + 9.25, 1.14, 3.17, level);
  for (const face of [
    wallFace(P(-0.71, 24.47), P(38.61, 24.47)),
    wallFace(P(38.7, 8.77), P(-0.71, 8.77)),
  ]) {
    const count = level === 1 ? 4 : 7;
    for (let i = 0; i < count; i++)
      lancet(out, face, (face.length * (i + 0.54)) / count, g + 12.25, 0.91, 2.06, level);
  }
  if (level >= 2) {
    const longSide = wallFace(P(3.03, 33.31), P(34.83, 33.67));
    for (let i = 0; i < 5; i++) {
      const u = (longSide.length * (i + 0.56)) / 5;
      lancet(out, longSide, u, g + 2.34, 1.12, 3.18, level);
      if (i % 2 === 0)
        box(out, 'trim', longSide, [u + 0.75, u + 1.12, 0.012, 0.066], g + 0.97, g + 1.33, C.trim);
    }
    const end = wallFace(P(65.96, 23.36), P(66.07, 9.52));
    for (const u of [4.61, 7.3, 9.91]) lancet(out, end, u, g + 8.5, 1.11, 2.79, level);
  }
}

function baptistery(out, level) {
  const mesh = withFootprintCaps(out),
    b = site.baptisteryCenter;
  extrude(mesh, 'foundation', site.baptistery, site.foundation, g + 0.43, C.mortar);
  extrude(mesh, 'rubble', site.baptistery, g + 0.36, g + 7.73, C.rubble);
  extrude(mesh, 'trim', site.octagon, g + 7.67, g + 8.08, C.trim);
  const r = outwardRing(site.octagon);
  for (const [i, a] of r.entries()) {
    const p = r[(i + 1) % r.length];
    tri(
      out,
      'metal',
      [a[0], g + 8.07, a[1]],
      [p[0], g + 8.07, p[1]],
      [b[0], g + 10.46, b[1]],
      C.metal,
    );
  }
  roof(out, [-24.05, 16.43], [-9.96, 16.43], 5.48, 7.63, 9.06, C.roof2);
  extrude(mesh, 'rubble', site.aula, site.foundation, g + 5.22, C.rubble);
  roof(out, [-33.8, 28.82], [-4.49, 28.98], 9.21, 5.17, 7.66);
  if (level >= 1)
    for (const face of faces(site.octagon).filter((f) => f.length >= 4.5)) {
      lancet(out, face, face.length * 0.5, g + 3.23, 0.84, 2.33, level);
    }
}

function portico(out, level) {
  const n0 = P(-10.12, 8.95),
    n1 = P(-0.68, 9.16),
    s0 = P(-10.2, 18.93),
    s1 = P(-0.71, 18.73);
  const south = wallFace(s0, s1),
    north = wallFace(n1, n0),
    west = wallFace(n0, s0);
  box(out, 'foundation', F, [-10.2, -0.66, 8.95, 18.92], g - 0.39, g + 0.29, C.mortar);
  archWall(out, south, [south.length * 0.51], 2.25, g + 0.27, g + 3.29, g + 6.42, 0.65, level);
  archWall(out, north, [north.length * 0.51], 2.25, g + 0.27, g + 3.29, g + 6.42, 0.65, level);
  pavingSteps(out, west, 2.74, 7.34, g - 0.06, g + 0.29, 0, 1.59, level);
  roof(out, [-5.39, 8.75], [-5.39, 18.96], 9.61, 6.39, 9.18, C.roof);
}

function tower(out, level) {
  const g = site.towerGrade,
    T = facade(site.towerCenter, site.towerAxis);
  const mesh = withFootprintCaps(out),
    square = ring(T, 7.55, 7.48);
  extrude(mesh, 'foundation', site.tower, site.foundation, g + 1.08, C.mortar);
  extrude(mesh, 'stone', site.tower, g + 1.02, g + 4.57, C.stone);
  extrude(mesh, 'stone', square, g + 4.53, g + 44.32, C.stone);
  box(out, 'trim', T, [-7.71, 7.71, -7.67, 7.67], g + 43.93, g + 44.46, C.trim);
  if (level === 0) box(out, 'stone', T, [-7.54, 7.54, -7.47, 7.47], g + 44.31, g + 53.86, C.stone);
  else
    for (const f of faces(square)) {
      archWall(
        out,
        f,
        [f.length * 0.315, f.length * 0.687],
        1.64,
        g + 44.37,
        g + 50.14,
        g + 53.86,
        0.79,
        level,
      );
      if (level >= 2)
        for (const i of [0, 1, 2]) {
          const u = f.length * (0.33 + i * 0.19);
          lancet(out, f, u, g + 12.3 + i * 8.8, 0.69, 2.22, level);
        }
    }
  box(out, 'trim', T, [-7.84, 7.84, -7.8, 7.8], g + 53.82, g + 54.5, C.trim);
  const oct = Array.from({ length: 8 }, (_, i) => {
    const a = (i + 0.5) * Math.PI * 0.25;
    return xz(T.P(5.25 * Math.cos(a), 0, 5.25 * Math.sin(a)));
  });
  extrude(mesh, 'stone', oct, g + 54.39, g + 61.45, C.stone);
  extrude(mesh, 'trim', oct, g + 61.11, g + 61.59, C.trim);
  const n = [8, 8, 12, 16][level];
  lathe(
    out,
    'tile',
    site.towerCenter,
    [
      [g + 61.55, 5.08, 5.08],
      [g + 62.02, 5.01, 5.01],
      [g + 72.55, 0.11, 0.11],
    ],
    n,
    C.roof2,
  );
  box(out, 'trim', T, [-0.07, 0.07, -0.07, 0.07], g + 72.49, g + 73, C.trim, { bottom: true });
  if (level >= 1)
    for (const face of faces(oct)) {
      lancet(out, face, face.length * 0.5, g + 56.37, 0.92, 3.52, level);
    }
}

function build(out, level) {
  basilica(out, level);
  baptistery(out, level);
  portico(out, level);
  tower(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
