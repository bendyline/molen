import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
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
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.91 },
  foundation: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  paving: { slot: 'foundation', graph: 'stone_basalt', roughness: 0.94 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.87 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.53 },
  door: { slot: 'trim', graph: 'wood_vertical', roughness: 0.87 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.73, metallic: 0.09 },
};

const C = {
  wall: rgb('ded9cb'),
  trim: rgb('e8e3d5'),
  plinth: rgb('bcb2a1'),
  roof: rgb('55595c'),
  crown: rgb('646a6a'),
  glass: rgb('4d5a65'),
  door: rgb('68483c'),
  iron: rgb('53524d'),
  gilt: rgb('ae8b4c'),
};
const g = site.grade;
const H = site.heights;
const F = facade(site.origin, site.axis);
const y = (h) => g + h;
const point = ([x, z], height) => [x, y(height), z];
const planar = (u, v) => {
  const [x, , z] = F.P(u, 0, v);
  return [x, z];
};

function roofRing(ring, center, u, v) {
  return ring.map((p) => {
    const dx = p[0] - center[0],
      dz = p[1] - center[1];
    const along = (dx * F.along[0] + dz * F.along[1]) * (u - 1);
    const across = (dx * F.normal[0] + dz * F.normal[1]) * (v - 1);
    return p.map((n, i) => n + along * F.along[i] + across * F.normal[i]);
  });
}

function shell(out, mesh, zone, rows) {
  const ring = outwardRing(zone.ring);
  let prior;
  for (const [height, su, sv] of rows) {
    const next = roofRing(ring, zone.center, su, sv);
    if (prior) {
      for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length;
        quad4(
          out,
          'slate',
          point(prior.ring[i], prior.height),
          point(prior.ring[j], prior.height),
          point(next[j], height),
          point(next[i], height),
          C.roof,
        );
      }
    }
    prior = { ring: next, height };
  }
  mesh.addCap(
    'slate',
    'palette:#ffffff',
    prior.ring,
    [],
    () => y(prior.height),
    [0, 1, 0],
    (p) => p,
    C.roof,
  );
}

function roof(out, mesh) {
  for (const r of site.roofs) {
    if (r.kind === 'central') {
      extrude(mesh, 'wall', r.ring, y(H.eave - 0.02), y(H.centerEave), C.wall);
      shell(out, mesh, r, [
        [H.centerEave, 1.013, 1.008],
        [16.72, 0.85, 0.78],
        [17.82, 0.65, 0.63],
      ]);
    } else if (r.kind === 'gallery') {
      shell(out, mesh, r, [
        [H.eave, 1.01, 1.028],
        [13.72, 0.99, 0.2],
        [14.12, 0.97, 0.062],
      ]);
    } else {
      shell(out, mesh, r, [
        [H.eave, 1.023, 1.036],
        [11.09, 0.93, 0.89],
        [14.31, 0.87, 0.77],
        [14.45, 0.902, 0.825],
        [16.37, 0.47, 0.31],
        [16.74, 0.29, 0.117],
      ]);
    }
  }
}

function pediment(out, W, front, detail) {
  const L = W.length;
  const a = -0.16,
    b = L + 0.16,
    mid = L * 0.5;
  const low = H.centerEave - 0.13,
    high = 17.64;
  const A = W.P(a, y(low), 0.29),
    B = W.P(b, y(low), 0.29),
    Ctop = W.P(mid, y(high), 0.29);
  tri(out, 'wall', A, B, Ctop, C.wall);
  tri(out, 'wall', W.P(b, y(low), -0.61), W.P(a, y(low), -0.61), W.P(mid, y(high), -0.61), C.wall);
  quad4(out, 'slate', A, Ctop, W.P(mid, y(high), -0.61), W.P(a, y(low), -0.61), C.roof);
  quad4(out, 'slate', Ctop, B, W.P(b, y(low), -0.61), W.P(mid, y(high), -0.61), C.roof);
  for (const [a, b] of [
    [A, B],
    [A, Ctop],
    [Ctop, B],
  ])
    beam(out, 'trim', a, b, 0.28, 0.3, C.trim);
  if (!detail) return;
  for (const t of [0.045, 0.322, 0.676, 0.953]) {
    const u = t * L;
    fbox(out, 'trim', W, u - 0.23, u + 0.23, y(4.58), y(14.14), 0.06, 0.31, C.trim);
    fbox(out, 'trim', W, u - 0.36, u + 0.36, y(13.83), y(14.31), 0.06, 0.46, C.trim);
    if (detail > 1)
      fbox(out, 'iron', W, u - 0.18, u + 0.18, y(13.48), y(13.87), 0.25, 0.37, C.gilt);
  }
  for (const t of [0.207, 0.501, 0.797]) {
    opening(out, W, L * t, y(5.5), 1.8, 6.56, {
      head: 'round',
      frameWidth: detail > 1 ? 0.19 : 0,
      glass: C.glass,
      frame: C.trim,
      mullions: detail > 1 ? 1 : 0,
      transoms: detail > 1 ? 3 : 0,
      mullionColor: C.trim,
      d: 0.1,
    });
    opening(out, W, L * t, y(0.18), 1.67, 3.62, {
      head: 'round',
      frameWidth: detail > 1 ? 0.145 : 0,
      glass: C.door,
      glassSlot: front ? 'door' : 'glass',
      frame: C.trim,
      mullions: detail > 1 ? 1 : 0,
      transoms: detail > 1 ? 2 : 0,
      sill: false,
    });
  }
  const projection = front ? 0.41 : 1.27;
  fbox(out, 'trim', W, -0.08, L + 0.08, y(4.48), y(4.81), -0.06, projection, C.trim, {
    bottom: true,
  });
  if (front || detail < 2) return;
  fbox(out, 'trim', W, 0, L, y(5.61), y(5.77), projection - 0.18, projection, C.trim);
  for (let j = 0; j <= 30; j++) {
    const u = (j * L) / 30;
    fbox(
      out,
      'trim',
      W,
      u - 0.065,
      u + 0.065,
      y(4.8),
      y(5.62),
      projection - 0.16,
      projection - 0.025,
      C.trim,
    );
  }
  for (let j = 0; j < 9; j++) {
    const u = ((j + 0.5) * L) / 9;
    fbox(out, 'trim', W, u - 0.12, u + 0.12, y(4.05), y(4.54), 0.02, 0.95, C.trim, {
      bottom: true,
    });
  }
}

function palace(out, mesh, level) {
  extrude(mesh, 'foundation', site.outline, site.foundation, y(0.31), C.plinth);
  extrude(mesh, 'wall', site.outline, y(0.31), y(H.eave), C.wall, { top: false });
  roof(out, mesh);
  const front = wallFace(site.front[0], site.front.at(-1));
  const rear = wallFace(...site.rear);
  pediment(out, front, true, level);
  pediment(out, rear, false, level);
  const center = planar(0.1, 16.4);
  const dome = [
    [17.55, 5.7, 7.67],
    [18.25, 5.64, 7.6],
    [19.36, 4.6, 6.55],
    [19.9, 3.04, 3.87],
    [H.crown, 1.08, 1.37],
  ];
  lathe(
    out,
    'slate',
    center,
    dome.map(([h, a, b]) => [y(h), a, b]),
    [10, 14, 18, 24][level],
    C.crown,
    { rotation: Math.atan2(F.along[1], F.along[0]) },
  );
  if (level) {
    lathe(
      out,
      'iron',
      center,
      [
        [y(H.crown), 0.105, 0.105],
        [y(20.65), 0.306, 0.306],
        [y(21.03), 0.13, 0.13],
        [y(21.63), 0, 0],
      ],
      8,
      C.iron,
    );
  }
  for (const W of courtyardWalls(site.outline)) {
    if (!level || W.length < 1.02) continue;
    const [endX, , endZ] = W.P(W.length, 0);
    const end = [endX, endZ];
    const centerFace = [site.front, site.rear].some((r) =>
      [W.origin, end].every((p) => r.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.002)),
    );
    if (centerFace) continue;
    fbox(out, 'trim', W, 0, W.length, y(H.eave - 0.48), y(H.eave - 0.21), -0.05, 0.14, C.trim);
    if (!level) continue;
    fbox(
      out,
      'trim',
      W,
      0,
      W.length,
      y(H.baseBand - 0.12),
      y(H.baseBand + 0.071),
      -0.03,
      0.088,
      C.trim,
    );
    const bays = Math.max(1, Math.round(W.length / 3.37));
    for (let i = 0; i < bays; i++) {
      const u = (W.length * (i + 0.5)) / bays;
      const width = Math.min(1.36, (W.length / bays) * 0.53);
      if (level > 1) {
        fbox(
          out,
          'trim',
          W,
          u - width * 0.78 - 0.085,
          u - width * 0.78 + 0.085,
          y(H.baseBand + 0.06),
          y(9.26),
          0.026,
          0.14,
          C.trim,
        );
      }
      opening(out, W, u, y(5.36), width, 2.87, {
        head: 'round',
        frame: C.trim,
        glass: C.glass,
        frameWidth: level > 2 ? 0.13 : 0,
        mullions: level > 1 ? 1 : 0,
        transoms: level > 2 ? 2 : 0,
        mullionColor: C.door,
      });
      opening(out, W, u, y(1.02), width * 0.89, 1.91, {
        frame: C.trim,
        glass: C.glass,
        frameWidth: level > 2 ? 0.09 : 0,
        mullions: level > 2 ? 1 : 0,
        transoms: level > 2 ? 1 : 0,
        mullionColor: C.door,
      });
    }
  }
  for (const r of site.roofs) {
    if (r.kind === 'central') continue;
    const [[a, b], [v0, v1]] = r.bounds;
    const inset = r.kind === 'pavilion' ? 1.19 : 1.82;
    for (const side of [-1, 1]) {
      for (const t of r.kind === 'pavilion' ? [0.3, 0.53, 0.76] : [0.36, 0.72]) {
        if (level === 0) break;
        const u = a + (b - a) * t;
        const hits = r.ring.flatMap((p, i) => {
          const q = r.ring[(i + 1) % r.ring.length];
          const pa = p.map((x, j) => x - site.origin[j]),
            qa = q.map((x, j) => x - site.origin[j]);
          const dot = (v, d) => v[0] * d[0] + v[1] * d[1];
          const from = dot(pa, F.along),
            to = dot(qa, F.along);
          if (u < Math.min(from, to) || u > Math.max(from, to) || from === to) return [];
          const ratio = (u - from) / (to - from);
          return [dot(pa, F.normal) + (dot(qa, F.normal) - dot(pa, F.normal)) * ratio];
        });
        const v = (side < 0 ? Math.min(...hits) : Math.max(...hits)) - side * inset;
        const face = facade(
          planar(u, v),
          site.axis.map((x) => x * side),
        );
        fbox(out, 'slate', face, -0.56, 0.56, y(10.98), y(12.31), -0.85, 0.54, C.roof);
        opening(out, face, 0, y(11.18), 0.69, 0.96, {
          head: 'round',
          frame: C.door,
          glass: C.glass,
          frameWidth: level > 1 ? 0.071 : 0,
          d: 0.552,
          sill: false,
        });
      }
    }
    const W = facade(planar(a + (b - a) * 0.66, (v0 + v1) * 0.5), site.axis);
    const h = r.kind === 'pavilion' ? 15.38 : 13.52;
    fbox(out, 'wall', W, -0.54, 0.54, y(h), y(h + 1.82), -0.62, 0.56, C.wall);
    if (level) fbox(out, 'trim', W, -0.65, 0.65, y(h + 1.77), y(h + 1.94), -0.71, 0.65, C.trim);
  }
}

function forecourt(out, level) {
  for (let i = 1; i < site.fence.length; i++) {
    const a = site.fence[i - 1],
      b = site.fence[i],
      W = wallFace(a.p, b.p);
    const base = Math.min(a.base, b.base);
    fbox(out, 'foundation', W, 0, W.length, y(base - 0.25), y(base + 0.53), -0.2, 0.2, C.plinth);
    if (!level) continue;
    for (const h of [0.76, 2.22])
      fbox(
        out,
        'iron',
        W,
        0,
        W.length,
        y(base + h - 0.028),
        y(base + h + 0.028),
        -0.044,
        0.044,
        C.iron,
      );
    if (level > 1) {
      const n = Math.max(1, Math.round(W.length / (level === 2 ? 0.48 : 0.29)));
      for (let j = 0; j < n; j++) {
        const u = ((j + 0.5) * W.length) / n;
        const high = 2.55 + (j % 3 === 1 ? 0.074 : 0);
        fbox(
          out,
          'iron',
          W,
          u - 0.019,
          u + 0.019,
          y(base + 0.52),
          y(base + high),
          -0.024,
          0.024,
          C.iron,
        );
      }
      if (i >= 8 && i <= 16) {
        const u = W.length * 0.5;
        const r = Math.min(0.48, u * 0.65);
        const pts = Array.from({ length: 9 }, (_, j) => {
          const a = j * Math.PI * 0.25;
          return W.P(u + r * Math.cos(a), y(base + 1.65 + r * Math.sin(a)), 0.042);
        });
        for (let j = 1; j < pts.length; j++)
          beam(out, 'iron', pts[j - 1], pts[j], 0.048, 0.038, C.gilt);
      }
    }
    if (i % 2 === 0 || i === 5 || i === 18) {
      fbox(
        out,
        'trim',
        W,
        W.length - 0.26,
        W.length + 0.26,
        y(base - 0.16),
        y(base + 2.63),
        -0.28,
        0.28,
        C.trim,
      );
      fbox(
        out,
        'trim',
        W,
        W.length - 0.36,
        W.length + 0.36,
        y(base + 2.55),
        y(base + 2.72),
        -0.36,
        0.36,
        C.trim,
      );
      if (level > 1)
        lathe(
          out,
          'trim',
          b.p,
          [
            [y(base + 2.71), 0.16, 0.16],
            [y(base + 2.82), 0.23, 0.23],
            [y(base + 3.03), 0.185, 0.185],
            [y(base + 3.1), 0.06, 0.06],
          ],
          8,
          C.plinth,
        );
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  palace(out, mesh, level);
  mesh.addCap(
    'paving',
    'palette:#ffffff',
    site.court,
    [],
    () => y(0.032),
    [0, 1, 0],
    (p) => p,
    rgb('9d998e'),
  );
  forecourt(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
