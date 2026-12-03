import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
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

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.9 },
  bronze: { slot: 'trim', graph: 'metal_copper', roughness: 0.82, metallic: 0.12 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.76 },
};
const C = {
  plaster: rgb('e0d6be'),
  trim: rgb('e1d6bd'),
  stone: rgb('a79a81'),
  roof: rgb('646a65'),
  bronze: rgb('878168'),
  glass: rgb('555d57'),
};
const along = (angle) => [Math.cos(angle), Math.sin(angle)];
const locate = ([x, z], angle, u, d) => {
  const [a, b] = along(angle);
  return [x + a * u - b * d, z + b * u + a * d];
};
const wallFaces = (ring) => outwardRing(ring).map((a, i, r) => wallFace(a, r[(i + 1) % r.length]));
function ringAt(center, angle, sides, radius) {
  return Array.from({ length: sides }, (_, i) =>
    locate(center, angle - (Math.PI * 2 * i) / sides, radius, 0),
  );
}
function pane(out, F, u, y, w, h, level, arch = false) {
  if (level >= 2) {
    opening(out, F, u, y, w, h, {
      head: arch ? 'round' : 'flat',
      frame: C.trim,
      glass: C.glass,
      frameWidth: 0.12,
      frameDepth: 0.076,
      d: 0.043,
      mullions: level === 3 ? 1 : 0,
      transoms: 0,
      sill: !arch,
    });
    return;
  }
  const P = (x, p) => F.P(u + x, y + p, 0.037);
  quad4(out, 'glass', P(-w / 2, 0), P(w / 2, 0), P(w / 2, h), P(-w / 2, h), C.glass);
}

function cross(out, center, y, scale) {
  const F = wallFace([center[0] - scale, center[1]], [center[0] + scale, center[1]]);
  fbox(out, 'bronze', F, scale * 0.95, scale * 1.05, y, y + scale * 1.44, -0.046, 0.046, C.bronze, {
    bottom: true,
  });
  fbox(
    out,
    'bronze',
    F,
    scale * 0.56,
    scale * 1.44,
    y + scale * 0.75,
    y + scale * 0.85,
    -0.046,
    0.046,
    C.bronze,
    { bottom: true },
  );
}
function onion(out, center, angle, base, span, radius, level) {
  const profile = [
    [0, 0.59],
    [0.07, 0.82],
    [0.19, 1],
    [0.35, 1.05],
    [0.53, 0.97],
    [0.7, 0.73],
    [0.86, 0.42],
    [0.96, 0.24],
    [1, 0.14],
  ];
  const limit = level === 0 ? profile.filter((_, i) => i % 2 === 0) : profile;
  lathe(
    out,
    'roof',
    center,
    limit.map(([u, r]) => [base + span * u, radius * r, radius * r]),
    level === 0 ? 8 : level === 1 ? 12 : 20,
    C.roof,
    { rotation: angle },
  );
  cross(out, center, base + span - 0.04, Math.max(0.51, radius * 0.26));
}

function surfaceRoof(out, ring, pieces, center, angle, eave, ridge, level) {
  const edges = outwardRing(ring),
    [ax, az] = along(angle);
  const across = ([x, z]) => (z - center[1]) * ax - (x - center[0]) * az;
  const width = Math.max(...ring.map((p) => Math.abs(across(p))));
  const height = (p) => ridge - ((ridge - eave) * Math.abs(across(p))) / width;
  for (const [outline, ...holes] of pieces) {
    const b = new MeshBufferBuilder();
    if (
      !b.addCap('roof', 'palette:#ffffff', outline, holes, height, [0, 1, 0], () => [0, 0], C.roof)
    )
      throw new Error('Sviyazhsk roof profile cannot be triangulated');
    const mesh = b.finalize();
    for (let i = 0; i < mesh.indices.length; i += 3) {
      const p = [0, 1, 2].map((j) =>
        mesh.positions.slice(3 * mesh.indices[i + j], 3 * mesh.indices[i + j] + 3),
      );
      tri(out, 'roof', ...p, C.roof);
    }
  }
  for (const [i, a] of edges.entries()) {
    const b = edges[(i + 1) % edges.length],
      F = wallFace(a, b),
      u = across(a),
      v = across(b);
    const cut = (F.length * u) / (u - v),
      breaks = cut > 0.001 && cut < F.length - 0.001 ? [0, cut, F.length] : [0, F.length];
    for (let j = 1; j < breaks.length; j++) {
      const a = F.P(breaks[j - 1], eave, 0),
        b = F.P(breaks[j], eave, 0);
      const c = [b[0], height([b[0], b[2]]), b[2]],
        d = [a[0], height([a[0], a[2]]), a[2]];
      const lo = d[1] - eave > 0.001,
        hi = c[1] - eave > 0.001;
      if (lo && hi) quad4(out, 'plaster', a, b, c, d, C.plaster);
      else if (lo || hi) tri(out, 'plaster', a, b, lo ? d : c, C.plaster);
    }
    if (level >= 2) {
      if (F.length > 1)
        fbox(out, 'trim', F, 0, F.length, eave - 0.25, eave - 0.074, -0.05, 0.11, C.trim);
    }
  }
}

function body(
  out,
  mesh,
  ring,
  roof,
  center,
  angle,
  grade,
  foundation,
  eave,
  ridge,
  level,
  finish = 'plaster',
  church = false,
) {
  extrude(mesh, 'stone', ring, foundation, grade + 0.43, C.stone, { top: false });
  extrude(mesh, finish, ring, grade + 0.42, grade + eave, C[finish], { top: false });
  surfaceRoof(out, ring, roof, center, angle, grade + eave, grade + ridge, level);
  if (level === 0 || church) return;
  const floors = eave >= 12 ? 3 : eave >= 8.5 ? 2 : 1;
  for (const F of wallFaces(ring)) {
    if (F.length < 2.5) continue;
    const n = Math.max(1, Math.round(F.length / (level === 1 ? 5.5 : 4.14)));
    for (let f = 0; f < floors; f++) {
      const y = grade + (1.28 + (f * (eave - 1.5)) / floors);
      for (let i = 0; i < n; i++) pane(out, F, ((i + 0.5) * F.length) / n, y, 1.12, 2.03, level);
      if (level >= 2 && f > 0)
        fbox(out, 'trim', F, 0, F.length, y - 0.36, y - 0.19, -0.04, 0.12, C.trim);
    }
  }
}

function northBelfry(out, mesh, church, level) {
  const { tower } = site,
    { grade, angle } = church;
  const y = (h) => grade + h;
  for (const [size, bottom, top] of [
    [5.12, 7.8, 20.1],
    [4.18, 19.83, 26.9],
    [3.53, 26.65, 29.24],
  ]) {
    const ring = ringAt(tower, angle + Math.PI / 4, 4, size);
    extrude(mesh, 'plaster', ring, y(bottom), y(top), C.plaster);
    if (level >= 1)
      for (const F of wallFaces(ring))
        pane(
          out,
          F,
          F.length * 0.5,
          y(bottom + (top - bottom) * 0.29),
          1.02,
          (top - bottom) * 0.4,
          level,
          true,
        );
  }
  const pillars = ringAt(tower, angle + Math.PI / 4, 4, 2.78);
  for (const p of pillars)
    extrude(mesh, 'trim', ringAt(p, angle + Math.PI / 4, 4, 0.61), y(29.21), y(34.83), C.trim, {
      top: false,
    });
  const crown = ringAt(tower, angle + Math.PI / 4, 4, 3.6);
  extrude(mesh, 'trim', crown, y(34.37), y(35.53), C.trim);
  if (level > 0) {
    for (const F of wallFaces(pillars)) {
      const u = F.length * 0.5,
        arc = roundArch(1.39, level === 1 ? 5 : 9);
      for (let i = 1; i < arc.length; i++) {
        const [a, h] = arc[i - 1],
          [b, k] = arc[i];
        const p = (a, h, d) => F.P(u + a, y(h), d);
        const A = p(a, 32.2 + h, 0.18),
          B = p(b, 32.2 + k, 0.18);
        const E = p(a, 32.2 + h, -0.24),
          D = p(b, 32.2 + k, -0.24);
        quad4(out, 'plaster', A, B, p(b, 34.5, 0.18), p(a, 34.5, 0.18), C.plaster);
        quad4(out, 'plaster', D, E, p(a, 34.5, -0.24), p(b, 34.5, -0.24), C.plaster);
        quad4(out, 'trim', E, D, B, A, C.trim);
      }
    }
    lathe(
      out,
      'bronze',
      tower,
      [
        [y(31.1), 0.67, 0.67],
        [y(31.36), 0.57, 0.57],
        [y(32.31), 0.36, 0.36],
        [y(32.67), 0.24, 0.24],
      ],
      level === 1 ? 8 : 12,
      C.bronze,
    );
  }
  extrude(
    mesh,
    'plaster',
    ringAt(tower, angle + Math.PI / 8, 8, 2.24),
    y(35.48),
    y(40.6),
    C.plaster,
  );
  if (level >= 2)
    for (const F of wallFaces(crown))
      fbox(out, 'trim', F, 0.12, F.length - 0.12, y(34.17), y(34.42), -0.19, 0.18, C.trim);
  onion(out, tower, angle, y(40.56), 3.42, 1.46, level);
}
function cathedral(out, mesh, church, level) {
  const { center, grade, ring, angle } = church;
  const y = (h) => grade + h;
  for (const [i, p] of [-4.39, 0, 4.39].map((u) => locate(site.apse, angle, 0, u)).entries()) {
    const rad = i === 1 ? 4.02 : 2.72,
      height = i === 1 ? 6.43 : 5.43;
    const r = ringAt(p, angle, level === 0 ? 8 : 12, rad);
    extrude(mesh, 'plaster', r, church.foundation, y(height), C.plaster);
    lathe(
      out,
      'roof',
      p,
      [
        [y(height - 0.04), rad + 0.2, rad + 0.2],
        [y(height + 2.3), 0.17, 0.17],
      ],
      level === 0 ? 8 : 12,
      C.roof,
      { rotation: angle },
    );
    if (level >= 1)
      for (const [i, F] of wallFaces(r).entries())
        if (i % 3 === 0) pane(out, F, F.length * 0.5, y(2.04), 0.59, 1.92, level, true);
  }
  extrude(
    mesh,
    'plaster',
    ringAt(center, angle, level === 0 ? 8 : 16, 3.58),
    y(15.52),
    y(23.49),
    C.plaster,
  );
  extrude(
    mesh,
    'trim',
    ringAt(center, angle, level === 0 ? 8 : 16, 3.77),
    y(23.16),
    y(23.63),
    C.trim,
  );
  onion(out, center, angle, y(23.4), 5.42, 4.39, level);
  for (const F of wallFaces(ring)) {
    const n = level === 0 ? 3 : 5;
    for (let j = 0; j < n; j++) {
      const u = (F.length * (j + 0.5)) / n,
        w = Math.min(3.08, (F.length * 0.43) / n),
        h = level === 0 ? 0.95 : 1.62;
      const P = (s, z) => F.P(u + s, y(church.eave - 0.15 + z), 0.071);
      const curve = roundArch(w, level === 0 ? 4 : 7);
      fan(
        out,
        'trim',
        [
          P(-w, 0),
          P(w, 0),
          ...curve
            .slice(1, -1)
            .reverse()
            .map(([s, z]) => P(s, (z * h) / w)),
        ],
        C.trim,
      );
      if (level > 0) {
        pane(out, F, u, y(6.16), 0.89, 3.92, level, true);
        pane(out, F, u, y(2.06), 0.74, 1.96, level, true);
        if (level >= 2)
          fbox(out, 'trim', F, u - w - 0.03, u - w + 0.13, y(0.81), y(12.58), 0, 0.13, C.trim);
      }
    }
  }
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  for (const c of site.churches) {
    body(
      out,
      mesh,
      c.ring,
      c.roof,
      c.center,
      c.angle,
      c.grade,
      c.foundation,
      c.eave,
      c.ridge,
      level,
      'plaster',
      c.id === 95194794,
    );
    if (c.id === 95194794) cathedral(out, mesh, c, level);
    else northBelfry(out, mesh, c, level);
  }
  for (const r of site.ranges)
    for (const [i, [ring, ...holes]] of r.polygons.entries()) {
      if (holes.length)
        extrude(mesh, r.color, ring, r.foundation, r.grade + r.eave, C[r.color], {
          holes,
          topSlot: 'roof',
          topColor: C.roof,
        });
      else
        body(
          out,
          mesh,
          ring,
          r.roofs[i],
          r.center,
          r.angle,
          r.grade,
          r.foundation,
          r.eave,
          r.ridge,
          level,
          r.color,
        );
    }
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
