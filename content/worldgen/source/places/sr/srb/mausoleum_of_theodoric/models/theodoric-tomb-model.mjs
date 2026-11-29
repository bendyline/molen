import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  carved: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  dome: { slot: 'roof', graph: 'stone_limestone_raw', roughness: 0.96 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.93 },
};
const C = {
  ashlar: rgb('b1a797'),
  carved: rgb('bfb5a3'),
  dome: rgb('71675b'),
  door: rgb('665347'),
  iron: rgb('535552'),
  shadow: rgb('807466'),
  dark: rgb('665e53'),
};
const y = (h) => site.grade + h,
  center = site.center;
const ring = (r, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = (-i * 2 * Math.PI) / n;
    return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)];
  });
const walls = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
function outside(a, b) {
  const F = wallFace(a, b),
    mid = F.P(F.length * 0.5, 0, 0);
  return (mid[0] - center[0]) * F.normal[0] + (mid[2] - center[1]) * F.normal[1] > 0
    ? F
    : wallFace(b, a);
}
function strip(out, slot, F, l, r, a, b, d = 0.11, c = C[slot]) {
  fbox(out, slot, F, l, r, y(a), y(b), -0.06, d, c);
}

function bays(out, mesh, level) {
  extrude(mesh, 'ashlar', site.lowerOutline, site.foundation, y(4.16), C.ashlar, { top: false });
  extrude(mesh, 'ashlar', site.outline, y(4.15), y(7.05), C.ashlar);
  for (const [a, b] of site.bays) {
    const F = outside(a, b),
      L = F.length,
      u = L * 0.5,
      w = L * 0.474;
    const arc = roundArch(w, level === 0 ? 3 : level === 1 ? 7 : 11);
    strip(out, 'ashlar', F, 0, u - w, 0.03, 4.18, 0.025);
    strip(out, 'ashlar', F, u + w, L, 0.03, 4.18, 0.025);
    const at = (s, h, d) => F.P(u + s, y(h), d);
    for (let i = 1; i < arc.length; i++) {
      const [[a, h], [b, k]] = [arc[i - 1], arc[i]];
      const A = at(a, 2.74 + h, 0.024),
        B = at(b, 2.74 + k, 0.024),
        D = at(a, 2.74 + h, -1.15),
        E = at(b, 2.74 + k, -1.15);
      quad4(out, 'ashlar', A, B, at(b, 4.21, 0.024), at(a, 4.21, 0.024), C.ashlar);
      quad4(out, 'carved', D, E, B, A, C.shadow);
      if (level >= 2)
        quad4(
          out,
          'carved',
          at(a, 2.74 + h, 0.041),
          at(b, 2.74 + k, 0.041),
          at(b, 2.89 + k, 0.041),
          at(a, 2.89 + h, 0.041),
          i % 3 === 0 ? C.carved : C.ashlar,
        );
    }
  }
  if (level > 0)
    for (const F of walls(site.outline)) {
      strip(out, 'carved', F, 0, F.length, 6.8, 7.03, 0.11);
      if (level >= 2 && F.length > 0.4)
        strip(out, 'carved', F, 0, F.length, 4.22, 4.3, 0.055, C.shadow);
    }
  const [a, b] = site.entry,
    F = outside(a, b),
    p = F.P(F.length * 0.5, 0, -0.69);
  const back = facade([p[0], p[2]], F.along);
  strip(out, 'door', back, -0.63, 0.63, 0.04, 2.93, 0.036);
  strip(out, 'carved', back, -0.81, -0.6, 0.035, 2.94, 0.116);
  strip(out, 'carved', back, 0.6, 0.81, 0.035, 2.94, 0.116);
  strip(out, 'carved', back, -0.82, 0.82, 2.83, 3.08, 0.129);
}
function drum(out, mesh, level) {
  const r = site.drum;
  extrude(mesh, 'ashlar', r, y(6.99), y(11.99), C.ashlar);
  const outer = ring(5.38, level === 0 ? 12 : level === 1 ? 22 : 32);
  extrude(mesh, 'carved', outer, y(11.5), y(12.07), C.carved);
  for (const F of walls(r)) {
    if (F.length < 1.6) continue;
    const u = F.length * 0.5;
    if (F.normal[0] < -0.94) {
      strip(out, 'door', F, u - 0.57, u + 0.57, 7.12, 9.56, 0.05);
      strip(out, 'carved', F, u - 0.73, u + 0.73, 9.54, 9.76, 0.16);
    } else if (level >= 2) {
      opening(out, F, u, y(8.43), 0.79, 1.81, {
        head: 'round',
        frameSlot: 'carved',
        glassSlot: 'ashlar',
        frame: C.carved,
        glass: C.shadow,
        frameWidth: 0.103,
        frameDepth: 0.067,
        d: 0.038,
        sill: false,
      });
    }
    if (level > 0) strip(out, 'carved', F, 0, F.length, 9.61, 9.77, 0.12);
  }
  if (level >= 2)
    for (const F of walls(outer)) {
      const n = Math.max(1, Math.round(F.length / (level === 2 ? 0.46 : 0.32)));
      for (let i = 0; i < n; i++) {
        const u = (F.length * (i + 0.5)) / n,
          l = Math.min(0.12, (F.length / n) * 0.36);
        const P = (s, h) => F.P(u + s, y(h), 0.025);
        quad4(out, 'carved', P(-l, 11.62), P(0, 11.69), P(l, 11.62), P(0, 11.55), C.shadow);
      }
    }
}
function stoneDome(out, level) {
  const N = [12, 24, 32, 40][level];
  const profile = [
    [11.99, 5.38],
    [12.48, 5.26],
    [13.1, 4.86],
    [13.79, 4.02],
    [14.45, 2.71],
    [14.92, 0.84],
    [15.08, 0.05],
  ];
  lathe(
    out,
    'dome',
    center,
    profile.map(([h, r]) => [y(h), r, r]),
    N,
    C.dome,
  );
  for (const { p } of site.lugs) {
    const dx = p[0] - center[0],
      dz = p[1] - center[1],
      r = Math.hypot(dx, dz);
    const F = facade(p, [dz / r, -dx / r]);
    if (level === 0) {
      strip(out, 'dome', F, -0.31, 0.31, 12.44, 14.12, 0.25);
      continue;
    }
    for (const [a, b] of [
      [-0.4, -0.175],
      [0.175, 0.4],
    ])
      fbox(out, 'dome', F, a, b, y(12.31), y(14.16), -0.73, 0.34, C.dome);
    fbox(out, 'dome', F, -0.39, 0.39, y(13.76), y(14.16), -0.73, 0.34, C.dome);
  }
}
function terrace(out, level) {
  if (level === 0) return;
  for (const F of walls(site.outline)) {
    const n = Math.max(1, Math.ceil(F.length / (level === 1 ? 0.8 : 0.3)));
    strip(out, 'iron', F, 0, F.length, 7.94, 8.01, 0.029);
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.12) * F.length) / n;
      fbox(out, 'iron', F, u - 0.018, u + 0.018, y(7.04), y(7.98), -0.063, 0.018, C.iron);
    }
  }
}
function stairs(out, level) {
  const F = facade(site.stair.origin, site.stair.axis),
    n = level === 0 ? 5 : 24,
    L = 8.4,
    width = 1.4;
  for (let i = 0; i < n; i++) {
    const u = (i * L) / n,
      grade = 7.04 * (1 - i / n);
    fbox(
      out,
      'carved',
      F,
      u,
      u + L / n + 0.035,
      y(grade - 0.32),
      y(grade),
      -width * 0.5,
      width * 0.5,
      C.carved,
    );
  }
  if (level === 0) return;
  for (const d of [-0.69, 0.69]) {
    beam(out, 'iron', F.P(0, y(8.0), d), F.P(L, y(0.97), d), 0.065, 0.055, C.iron);
    for (let i = 0; i <= 6; i++) {
      const u = (L * i) / 6,
        h = 7.04 * (1 - i / 6);
      fbox(out, 'iron', F, u - 0.024, u + 0.024, y(h), y(h + 0.96), d - 0.024, d + 0.024, C.iron);
    }
  }
}
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  bays(out, mesh, level);
  drum(out, mesh, level);
  stoneDome(out, level);
  terrace(out, level);
  stairs(out, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
