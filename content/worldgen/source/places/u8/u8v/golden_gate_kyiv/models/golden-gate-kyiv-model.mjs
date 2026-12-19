import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.97 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.83 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.86 },
};
const brick = rgb('a87a6b'),
  pale = rgb('b68a78'),
  brickDark = rgb('986f60'),
  ivory = rgb('b3a68d');
const logs = rgb('8a7159'),
  darkWood = rgb('6b5a47'),
  siding = rgb('8e775d');
const tile = rgb('9e7761'),
  gold = rgb('b6a06a'),
  dark = rgb('5a5146'),
  green = rgb('77835d');
const F = wallFace(...site.front),
  f = F.P,
  mid = F.length / 2;
const h = (y) => site.floor + y,
  p = (u, y, v) => f(u + mid, h(y), v),
  xz = ([x, , z]) => [x, z];
const local = (q) =>
  [F.along, F.normal].map(([a, b]) => a * (q[0] - site.center[0]) + b * (q[1] - site.center[1]));

function doorway(out, face, middle, width, base, top, depth, level) {
  const r = width / 2,
    spring = base + 2.12,
    arc = roundArch(r, [5, 9, 14, 18][level]);
  for (const [i, [u, y]] of arc.slice(0, -1).entries()) {
    const [v, z] = arc[i + 1],
      A = face.P(middle + u, spring + y, 0.07),
      B = face.P(middle + v, spring + z, 0.07);
    const C = face.P(middle + v, top, 0.07),
      D = face.P(middle + u, top, 0.07);
    quad4(out, 'brick', A, B, C, D, i % 3 === 0 ? brick : brickDark);
    quad4(
      out,
      'brick',
      face.P(middle + v, spring + z, -depth),
      face.P(middle + u, spring + y, -depth),
      face.P(middle + u, top, -depth),
      face.P(middle + v, top, -depth),
      brick,
    );
    quad4(
      out,
      'brick',
      B,
      A,
      face.P(middle + u, spring + y, -depth),
      face.P(middle + v, spring + z, -depth),
      pale,
    );
    if (level >= 1) {
      const point = (a, b, s) => face.P(middle + a * s, spring + b * s, 0.1);
      quad4(
        out,
        'brick',
        point(u, y, 1),
        point(u, y, 1.14),
        point(v, z, 1.14),
        point(v, z, 1),
        i % 2 ? brick : pale,
      );
    }
  }
}

function tunnel(out, mesh, level) {
  const aft = wallFace(xz(p(2.47, 0, -26.65)), xz(p(-2.47, 0, -26.65)));
  const starts = [
    { f: F, len: 3.95, top: 8.18 },
    { f: aft, len: 6.33, top: 13 },
  ];
  for (const item of starts)
    doorway(out, item.f, item.f.length / 2, 4.86, h(0.05), h(item.top), item.len, level);
  const ring = [
    [-2.44, -26.84],
    [-2.44, -0.016],
    [2.44, -0.016],
    [2.44, -26.84],
  ].map(([u, v]) => xz(p(u, 0, v)));
  extrude(mesh, 'stone', ring, h(-0.87), h(0.02), ivory);
  const doors = wallFace(xz(p(-2.14, 0, -6.62)), xz(p(2.14, 0, -6.62)));
  for (const [a, b] of [
    [0.1, 2.05],
    [2.24, doors.length - 0.11],
  ])
    fbox(out, 'wood', doors, a, b, h(0.03), h(5.18), -0.11, 0.08, darkWood);
  if (level >= 1)
    for (const u of [0.51, 1.1, 1.62, 2.62, 3.14, 3.73])
      fbox(out, 'metal', doors, u - 0.018, u + 0.018, h(0.19), h(5.05), 0.082, 0.102, dark);
}

function slope(out, mesh, row, level) {
  const r = outwardRing(row.ring),
    [low, high] = row.span[1];
  const height = (q) =>
    h(0.16 + (row.height - 0.16) * Math.max(0, Math.min(1, (high - local(q)[1]) / (high - low))));
  mesh.addCap('grass', 'palette:#ffffff', r, [], height, [0, 1, 0], (q) => q, green);
  for (const [i, q] of r.entries()) {
    const a = r[(i + 1) % r.length];
    quad4(
      out,
      'wood',
      [q[0], h(-0.7), q[1]],
      [a[0], h(-0.7), a[1]],
      [a[0], height(a), a[1]],
      [q[0], height(q), q[1]],
      siding,
    );
    if (level >= 1 && Math.hypot(q[0] - a[0], q[1] - a[1]) > 2.2)
      beam(
        out,
        'stone',
        [q[0], height(q) + 0.04, q[1]],
        [a[0], height(a) + 0.04, a[1]],
        0.12,
        0.13,
        ivory,
      );
  }
}

function wings(out, mesh, level) {
  for (const [i, row] of site.parts.entries()) {
    if (row.use === 'dome' || row.use === 'chapel') continue;
    if (row.use === 'crenel' && level === 0 && i % 3 !== 0) continue;
    if (row.shape === 'skillion') {
      slope(out, mesh, row, level);
      continue;
    }
    const part = (outline) => {
      const light = row.use === 'timber' ? logs : brick;
      const eave = row.height - row.roof;
      extrude(
        mesh,
        row.use === 'timber' ? 'wood' : 'brick',
        outline,
        h(row.base || -0.99),
        h(eave),
        light,
        {
          topSlot: row.use === 'timber' ? 'wood' : 'stone',
          topColor: row.use === 'timber' ? darkWood : brickDark,
        },
      );
    };
    const [a, b] = row.span[0],
      [c, d] = row.span[1];
    const rings =
      level === 0 && row.id === 514581285
        ? [
            [
              [a, c],
              [a, d],
              [b, d],
              [b, c],
            ].map(([u, v]) => xz(p(u, 0, v))),
          ]
        : (row.slices ?? [row.ring]);
    for (const outline of rings)
      part(level === 0 && outline.length > 8 ? outline.filter((_, j) => j % 3 === 0) : outline);
    if (row.shape === 'gabled') {
      const u = (a + b) / 2,
        e = row.height - row.roof;
      const A = p(a, e, c),
        B = p(a, e, d),
        C = p(u, row.height, d),
        D = p(u, row.height, c),
        G = p(b, e, d),
        H = p(b, e, c);
      quad4(out, 'tile', A, B, C, D, tile);
      quad4(out, 'tile', D, C, G, H, tile);
      tri(out, 'wood', B, G, C, logs);
      tri(out, 'wood', H, A, D, logs);
    }
    if (level >= 2 && row.use === 'timber' && row.base === 0) {
      const ring = outwardRing(row.ring);
      for (const [j, a] of ring.entries()) {
        const f = wallFace(a, ring[(j + 1) % ring.length]);
        if (f.length < 2.12) continue;
        const next = [0.52, 0.49][level - 2];
        for (let y = 0.53; y < row.height - 0.14; y += next)
          fbox(out, 'wood', f, -0.047, f.length + 0.046, h(y), h(y + 0.071), 0.003, 0.061, logs);
        for (const u of [0.02, f.length - 0.042])
          fbox(
            out,
            'wood',
            f,
            u - 0.06,
            u + 0.06,
            h(0.24),
            h(row.height - 0.08),
            0.033,
            0.106,
            darkWood,
          );
      }
    }
  }
}

function vaultedCap(out, row, level) {
  const [a, b] = row.span[0],
    [c, d] = row.span[1],
    u = (a + b) / 2,
    e = row.height - row.roof;
  const depth = d - c,
    width = b - a,
    turn = width < depth;
  const n = [3, 7, 11, 15][level];
  const ends = (side, i) => {
    const angle = (i * Math.PI) / n;
    const y = e + row.roof * Math.sin(angle);
    return turn
      ? p(u + width * 0.5 * Math.cos(angle), y, side ? d : c)
      : p(side ? b : a, y, (c + d) * 0.5 + depth * 0.5 * Math.cos(angle));
  };
  for (let i = 0; i < n; i++) {
    const A = ends(false, i),
      B = ends(true, i),
      C = ends(true, i + 1),
      D = ends(false, i + 1);
    if (turn) quad4(out, 'tile', D, C, B, A, tile);
    else quad4(out, 'tile', A, B, C, D, tile);
    const foot = (q) => [q[0], h(e) - 0.012, q[2]];
    if (i !== 0 && i !== n - 1) {
      quad4(out, 'brick', A, D, foot(D), foot(A), pale);
      quad4(out, 'brick', C, B, foot(B), foot(C), brick);
    } else {
      const P = i === 0 ? A : D,
        Q = i === 0 ? D : A;
      tri(out, 'brick', P, Q, foot(Q), pale);
      const S = i === 0 ? B : C,
        T = i === 0 ? C : B;
      tri(out, 'brick', T, S, foot(T), brick);
    }
  }
}

function chapel(out, mesh, level) {
  for (const row of site.parts.filter((s) => s.use === 'chapel')) {
    if (level === 0 && [514581260, 514581261].includes(row.id)) continue;
    const eave = row.height - row.roof;
    const shell =
      level === 0 && row.ring.length > 8 ? row.ring.filter((_, i) => i % 3 === 0) : row.ring;
    if (eave > row.base + 0.01) extrude(mesh, 'brick', shell, h(row.base - 0.02), h(eave), pale);
    if (row.shape === 'pyramidal') {
      const ring = outwardRing(row.ring);
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length],
          c = row.center;
        tri(
          out,
          'tile',
          [a[0], h(eave), a[1]],
          [b[0], h(eave), b[1]],
          [c[0], h(row.height), c[1]],
          tile,
        );
      }
    } else if (row.shape === 'round') vaultedCap(out, row, level);
  }
  const dome = site.parts.find((row) => row.use === 'dome');
  const domeProfile =
    level === 0
      ? [
          [h(25), 1.74, 1.74],
          [h(26.19), 1.31, 1.31],
          [h(dome.height), 0.06, 0.061],
        ]
      : [
          [h(25.0), 1.74, 1.74],
          [h(25.52), 1.74, 1.74],
          [h(26.16), 1.38, 1.38],
          [h(26.65), 0.86, 0.86],
          [h(26.94), 0.44, 0.44],
          [h(dome.height), 0.06, 0.061],
        ];
  lathe(out, 'metal', dome.center, domeProfile, [7, 12, 18, 24][level], gold);
  const [x, z] = dome.center;
  beam(
    out,
    'metal',
    [x, h(dome.height - 0.1), z],
    [x, h(dome.height + 1.13), z],
    0.049,
    0.049,
    gold,
  );
  beam(
    out,
    'metal',
    [x - 0.37, h(dome.height + 0.78), z],
    [x + 0.37, h(dome.height + 0.78), z],
    0.046,
    0.049,
    gold,
  );
  if (level === 0) return;
  const row = site.parts.find((s) => s.id === 514581252),
    f = wallFace(
      xz(p(row.span[0][0], 0, row.span[1][1])),
      xz(p(row.span[0][1], 0, row.span[1][1])),
    );
  for (const t of [0.19, 0.5, 0.81])
    opening(out, f, f.length * t, h(15.02), 0.66, 2.47, {
      head: 'round',
      glassSlot: 'dark',
      frameSlot: 'brick',
      glass: dark,
      frame: brickDark,
      frameWidth: level === 1 ? 0 : 0.052,
      frameDepth: 0.16,
      d: 0.084,
      sill: false,
    });
  if (level >= 2) {
    for (const u of [-3.52, 3.57])
      for (const y of [2.46, 4.74, 6.35])
        fbox(out, 'dark', F, mid + u - 0.12, mid + u + 0.12, h(y), h(y + 0.39), 0.079, 0.14, dark);
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  wings(out, mesh, level);
  tunnel(out, mesh, level);
  chapel(out, mesh, level);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['grass'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['grass'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['grass'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['grass'] });
export const buildMaster = buildCloseup;
