import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  lathe,
  opening,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  limestone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.91 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.9 },
  fabric: { slot: 'trim', graph: 'fabric_canvas', roughness: 0.95 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  timber: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.73 },
};
const C = {
  brick: rgb('ad7762'),
  stone: rgb('c8c1aa'),
  pale: rgb('d3cbb6'),
  roof: rgb('697476'),
  soffit: rgb('888a7d'),
  glass: rgb('58645c'),
  iron: rgb('565c52'),
  wood: rgb('687d68'),
  fabric: rgb('d6d2bd'),
};
const P = (u, v) => site.origin.map((x, i) => x + u * site.axis[i] + v * site.cross[i]);
const y = (h) => site.grade + h;
const at = (u, h, v) => {
  const [x, z] = P(u, v);
  return [x, y(h), z];
};
const F = (a, b, c, d) => wallFace(P(a, b), P(c, d));
const rect = (a, b, c, d) => [
  [a, b],
  [a, d],
  [c, d],
  [c, b],
];
const box = (out, slot, W, a, b, h, k, v, w, color) =>
  fbox(out, slot, W, a, b, y(h), y(k), v, w, color);

function sash(out, W, u, h, width, height, d, { arch = false, shade = false } = {}) {
  opening(out, W, u, y(h), width, height, {
    head: arch ? 'round' : 'flat',
    glass: C.glass,
    frame: C.pale,
    frameSlot: 'limestone',
    frameWidth: d === 3 ? 0.131 : 0,
    frameDepth: 0.109,
    d: 0.046,
    mullions: d > 1 ? 1 : 0,
    transoms: d === 3 ? 2 : 0,
    sill: d > 1,
  });
  if (d > 1 && shade) {
    const half = width * 0.63,
      p = (x, h, o) => W.P(u + x, y(h), o);
    quad4(
      out,
      'fabric',
      p(-half, h + height + 0.03, 0.56),
      p(half, h + height + 0.03, 0.56),
      p(half, h + height + 0.67, 0.043),
      p(-half, h + height + 0.67, 0.043),
      C.fabric,
    );
    quad4(
      out,
      'fabric',
      p(-half, h + height - 0.17, 0.56),
      p(half, h + height - 0.17, 0.56),
      p(half, h + height + 0.035, 0.56),
      p(-half, h + height + 0.035, 0.56),
      C.fabric,
    );
  }
}

function roofTier(out, mesh, base, ridge, lower, upper, covered) {
  for (let i = 0; i < base.length; i++) {
    const j = (i + 1) % base.length;
    quad4(
      out,
      'slate',
      at(base[i][0], lower, base[i][1]),
      at(base[j][0], lower, base[j][1]),
      at(ridge[j][0], upper, ridge[j][1]),
      at(ridge[i][0], upper, ridge[i][1]),
      C.roof,
    );
  }
  if (
    covered &&
    !mesh.addCap(
      'slate',
      'palette:#ffffff',
      ridge.map((p) => P(...p)),
      [],
      () => y(upper),
      [0, 1, 0],
      (p) => p,
      C.roof,
    )
  )
    throw Error('Moncloa ridge cap could not be triangulated');
}

function roofs(out, mesh, d) {
  const shoulders = rect(1.9, 2.5, 37.98, 14.56);
  roofTier(out, mesh, rect(0.08, -0.16, 39.82, 17.54), shoulders, 10.48, 13.55, false);
  roofTier(out, mesh, shoulders, rect(3.38, 6.72, 36.45, 10.9), 13.55, 14.66, true);
  roofTier(
    out,
    mesh,
    rect(10.23, 25.87, 29.32, 34.15),
    rect(12.02, 27.39, 27.51, 31.8),
    10.47,
    12.31,
    true,
  );
  for (const u of [3.26, 36.36]) {
    const pad = rect(u - 2.53, 0.52, u + 2.53, 6.32).map((p) => P(...p));
    extrude(mesh, 'brick', pad, y(10.44), y(13.68), C.brick);
    const collar = rect(u - 1.42, 1.66, u + 1.42, 5.18),
      sill = rect(u - 2.69, 0.35, u + 2.69, 6.46);
    roofTier(out, mesh, sill, collar, 13.63, 16.46, false);
    roofTier(out, mesh, collar, rect(u - 0.55, 2.54, u + 0.55, 4.27), 16.46, 17.1, true);
    lathe(
      out,
      'iron',
      P(u, 3.41),
      [
        [y(16.96), 0.1, 0.1],
        [y(17.59), 0.12, 0.12],
        [y(18.18), 0, 0],
      ],
      d > 1 ? 8 : 5,
      C.iron,
    );
  }
  if (d) {
    for (let i = 1; i < 10; i++) {
      const u = 3.78 + i * 3.21,
        w = F(u + 0.62, 0.71, u - 0.62, 0.71);
      box(out, 'slate', w, 0, w.length, 11.42, 12.95, -1.47, 0, C.roof);
      gableRoof(out, 'slate', P(u, 0.67), P(u, 2.11), 1.24, y(12.92), y(13.31), C.roof, {
        overhang: 0.085,
        endSlot: 'limestone',
        endColor: C.pale,
      });
      sash(out, w, w.length * 0.5, 11.66, 0.72, 0.76, d);
    }
  }
}

function portico(out, mesh, d) {
  const W = F(12.18, 34.035, 26.16, 34.035),
    mid = W.length * 0.5;
  const left = 3.89,
    right = 10.57;
  extrude(mesh, 'limestone', site.portico, y(3.72), y(4.18), C.stone);
  for (let i = 0; i < 4; i++) {
    const x = left + 0.43 + ((right - left - 0.86) * i) / 3;
    const [cx, , cz] = W.P(x, 0, 1.88);
    lathe(
      out,
      'limestone',
      [cx, cz],
      [
        [y(0.19), 0.3, 0.3],
        [y(0.36), 0.32, 0.32],
        [y(0.49), 0.24, 0.24],
        [y(3.47), 0.215, 0.215],
        [y(3.59), 0.28, 0.28],
        [y(3.76), 0.38, 0.38],
      ],
      d > 1 ? 14 : 8,
      C.pale,
    );
  }
  for (let i = 0; i < 5; i++)
    box(
      out,
      'limestone',
      W,
      left - 0.29,
      right + 0.28,
      -0.34,
      0.21 - i * 0.114,
      i * 0.51,
      (i + 1) * 0.51,
      C.stone,
    );
  box(out, 'limestone', W, left - 0.02, right + 0.01, 4.92, 5.13, 2.06, 2.22, C.pale);
  for (const end of [left, right])
    box(out, 'limestone', W, end - 0.04, end + 0.09, 4.92, 5.13, 0.18, 2.12, C.pale);
  if (d) {
    const bars = d === 3 ? 18 : 9;
    for (let i = 0; i <= bars; i++) {
      const p = left + ((right - left) * i) / bars;
      box(out, 'limestone', W, p - 0.069, p + 0.069, 4.16, 4.94, 2.026, 2.17, C.pale);
    }
    opening(out, W, mid, y(0.25), 1.62, 2.84, {
      head: 'flat',
      glassSlot: 'timber',
      glass: C.wood,
      frameSlot: 'limestone',
      frame: C.pale,
      frameWidth: d > 1 ? 0.184 : 0,
      transoms: d > 1 ? 2 : 0,
      mullions: 1,
    });
    for (const offset of [-4.94, 4.94]) {
      sash(out, W, mid + offset, 0.96, 1.35, 1.88, d, { shade: true });
      sash(out, W, mid + offset, 4.38, 1.51, 2.67, d, { shade: true });
      sash(out, W, mid + offset, 8.47, 1.11, 0.98, d);
    }
    for (const offset of [-2.06, 2.06])
      sash(out, W, mid + offset, 4.77, 0.91, 1.49, d, { arch: true });
    sash(out, W, mid, 5.18, 1.61, 1.86, d, { shade: true });
    sash(out, W, mid, 8.5, 1.11, 1.04, d);
  }
}

function windows(out, d) {
  if (!d) return;
  const front = F(39.85, 0, 0, 0);
  for (let i = 0; i < 11; i++) {
    const u = 1.64 + i * 3.66;
    if (i > 4) sash(out, front, u, -3.26, 0.91, 1.78, d);
    sash(out, front, u, 0.36, 1.12, 2.18, d);
    sash(out, front, u, 4.55, 1.24, 2.59, d);
    if (i % 2 === 0) sash(out, front, u, 8.24, 1.05, 1.43, d);
  }
  box(out, 'limestone', front, 0.015, front.length - 0.015, 9.97, 10.33, -0.03, 0.19, C.pale);
  for (const W of courtyardWalls(site.shell)) {
    if (W.length < 3.46) continue;
    const north = W.normal[0] * site.cross[0] + W.normal[1] * site.cross[1] < -0.969;
    const southFront =
      W.normal[0] * site.cross[0] + W.normal[1] * site.cross[1] > 0.969 &&
      W.origin[1] > site.origin[1] + 0.8;
    if (north || southFront) continue;
    const n = Math.max(1, Math.round(W.length / 3.77));
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * W.length) / n;
      sash(out, W, u, 0.94, 0.92, 1.66, d);
      sash(out, W, u, 4.56, 1.29, 2.41, d);
      if (d > 1) sash(out, W, u, 8.52, 1.04, 1.05, d);
    }
    box(out, 'limestone', W, 0.013, W.length - 0.013, 9.97, 10.21, -0.03, 0.159, C.pale);
  }
  if (d > 1)
    for (const wall of [front, F(9.67, 34.04, 29.72, 34.04)]) {
      for (const h of [0.53, 1.07, 1.56, 2.13, 2.64, 3.19])
        box(out, 'limestone', wall, 0, wall.length, h, h + 0.035, 0.003, 0.05, C.soffit);
    }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  const holes = [site.innerVolume];
  extrude(mesh, 'limestone', site.shell, site.foundation, y(3.61), C.stone, { holes, top: false });
  extrude(mesh, 'brick', site.shell, y(3.59), y(10.48), C.brick, {
    holes,
    topSlot: 'slate',
    topColor: C.roof,
  });
  extrude(mesh, 'brick', site.innerVolume, site.foundation, y(7.32), C.brick, {
    topSlot: 'slate',
    topColor: C.roof,
  });
  roofs(out, mesh, d);
  portico(out, mesh, d);
  windows(out, d);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
