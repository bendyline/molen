import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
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
  board: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.95 },
  concrete: { slot: 'trim', graph: 'concrete_plain', roughness: 0.96 },
  gravel: { slot: 'roof', graph: 'concrete_panel', roughness: 0.97 },
  wing: { slot: 'wall', graph: 'concrete_panel', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.68 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
};
const C = {
  gallery: rgb('aaa99d'),
  panel: rgb('a5a59b'),
  concrete: rgb('c0bcb0'),
  roof: rgb('95978e'),
  wing: rgb('abaaa0'),
  glass: rgb('59615f'),
  metal: rgb('565a54'),
  shade: rgb('82857d'),
};
const F = wallFace(...site.front),
  Y = (y) => site.grade + y;
const xz = ([x, , z]) => [x, z];
const box = (o, slot, a, b, y, h, d, e, tint) => fbox(o, slot, F, a, b, Y(y), Y(h), d, e, tint);
const frontPanel = (o, slot, a, b, y, h, d, tint) =>
  quad4(o, slot, F.P(a, Y(y), d), F.P(b, Y(y), d), F.P(b, Y(h), d), F.P(a, Y(h), d), tint);
const floor = 4.47,
  soffit = 4.06,
  roof = 12.1;
function solids(out, polygons, a, b, slot, tint, topSlot = 'gravel') {
  for (const [outer, ...holes] of polygons)
    extrude(out, slot, outer, Y(a), Y(b), tint, { holes, topSlot, topColor: C.roof });
}
function facedPanels(out, a, b, lo, hi, d, level) {
  const w = b - a,
    n = Math.ceil(w / (level === 1 ? 2.6 : 1.22)),
    rows = 3;
  for (let j = 0; j < rows; j++) {
    const y = lo + ((hi - lo) * j) / rows,
      h = lo + ((hi - lo) * (j + 1)) / rows;
    for (let i = 0; i < n; i++) {
      const x = a + (w * i) / n,
        z = a + (w * (i + 1)) / n;
      const tint = (i * 19 + j * 7) % 8 < 3 ? C.panel : C.gallery;
      frontPanel(out, 'board', x + 0.018, z - 0.018, y + 0.021, h - 0.019, d + 0.006, tint);
    }
  }
  for (let i = 1; i < rows; i++) {
    const y = lo + ((hi - lo) * i) / rows;
    frontPanel(out, 'concrete', a, b, y - 0.012, y + 0.016, d + 0.012, C.concrete);
  }
}
function gallery(out, mesh, level) {
  const [l, r] = site.entry,
    d = site.openingDepth;
  solids(mesh, [[site.outline]], soffit, floor, 'concrete', C.concrete);
  for (const part of [site.upperRear, site.sideBlocks])
    solids(mesh, part, floor, roof, 'board', C.gallery);
  box(out, 'board', l, r, 10.78, roof, d - 0.045, 0.025, C.gallery);
  box(out, 'concrete', l + 0.018, r - 0.018, floor, 4.74, d, 0.1, C.concrete);
  frontPanel(out, 'glass', l + 0.14, r - 0.14, floor + 0.2, 10.61, d - 0.006, C.glass);
  box(out, 'concrete', 0, F.length, soffit - 0.018, floor + 0.068, -0.19, 0.085, C.concrete);
  for (const u of [l - 0.08, r + 0.08])
    box(out, 'concrete', u - 0.09, u + 0.09, 4.67, 10.82, d, 0.051, C.concrete);
  if (level >= 1) {
    facedPanels(out, 0.071, l - 0.18, floor + 0.12, 11.99, 0.013, level);
    facedPanels(out, r + 0.16, F.length - 0.044, floor + 0.12, 11.99, 0.013, level);
    for (const f of [0.22, 0.44, 0.66, 0.83]) {
      const u = l + (r - l) * f;
      frontPanel(out, 'metal', u - 0.041, u + 0.041, 4.78, 10.62, d + 0.025, C.metal);
    }
    frontPanel(out, 'metal', l + 0.12, r - 0.1, 8.04, 8.13, d + 0.028, C.metal);
    const ring = outwardRing(site.outline);
    for (const [i, p] of ring.entries()) {
      const S = wallFace(p, ring[(i + 1) % ring.length]);
      if (S.length < 14 || S.normal[0] * F.normal[0] + S.normal[1] * F.normal[1] > 0.94) continue;
      const n = Math.ceil(S.length / (level === 1 ? 2.7 : 1.22));
      for (let j = 0; j < n; j++) {
        const a = (S.length * j) / n + 0.019,
          b = (S.length * (j + 1)) / n - 0.019;
        for (let k = 0; k < 3; k++)
          quad4(
            out,
            'board',
            S.P(a, Y(4.56 + k * 2.43), 0.014),
            S.P(b, Y(4.56 + k * 2.43), 0.014),
            S.P(b, Y(6.92 + k * 2.43), 0.014),
            S.P(a, Y(6.92 + k * 2.43), 0.014),
            (i + j + k) % 4 ? C.gallery : C.panel,
          );
      }
    }
  }
  solids(mesh, site.pod, site.foundation - site.grade, soffit, 'wing', C.shade);
  for (const [i, u] of [1.55, 6.01, 10.51, 15.18, 20.04, 24.82, 29.52, 34.4, 39.1].entries()) {
    const p = xz(F.P(u, 0, -0.9));
    const b = i >= 6 ? Math.min(-0.13, site.stairGrade - site.grade) : -0.48;
    const sides = level === 0 ? 6 : level === 1 ? 8 : 12;
    lathe(
      out,
      'concrete',
      p,
      [
        [Y(b), 0.312, 0.312],
        [Y(soffit + 0.014), 0.296, 0.296],
      ],
      sides,
      C.concrete,
    );
  }
  solids(mesh, site.roofHouse, roof - 0.06, 13.11, 'concrete', C.gallery);
}
function stairs(out, level) {
  const [l, r] = site.entry,
    a = l + 0.38,
    b = r - 0.31;
  const length = 13.25,
    landing = 2.1,
    ext = length + landing,
    base = Math.min(0.18, site.stairGrade - site.grade);
  box(out, 'concrete', a, b, 3.92, floor, -0.73, landing, C.concrete);
  const main = level === 0 ? 7 : level === 1 ? 15 : 24;
  for (let i = 0; i < main; i++) {
    const u = landing + ((length - landing) * i) / main,
      v = landing + ((length - landing) * (i + 1)) / main;
    const y = floor - ((floor - base) * i) / main,
      h = floor - ((floor - base) * (i + 1)) / main;
    box(out, 'concrete', a + 0.27, b - 0.27, h - 0.181, y, u - 0.025, v, C.concrete);
  }
  for (const [l, r] of [
    [a, a + 0.3],
    [b - 0.3, b],
  ]) {
    const p = (u, y, d) => F.P(u, Y(y), d);
    const A = p(l, base, ext - landing),
      B = p(r, base, ext - landing),
      C0 = p(r, floor + 0.75, landing),
      D = p(l, floor + 0.75, landing);
    quad4(out, 'concrete', A, B, C0, D, C.concrete);
    tri(out, 'concrete', A, D, p(l, base, landing), C.concrete);
    tri(out, 'concrete', B, p(r, base, landing), C0, C.concrete);
    if (level >= 1) {
      const mid = (l + r) * 0.5;
      for (const t of [0.04, 0.22, 0.41, 0.61, 0.8, 0.98]) {
        const d = landing + (ext - landing * 2) * t,
          y = floor + 0.72 - (floor + 0.72 - base) * t;
        box(out, 'metal', mid - 0.041, mid + 0.041, y, y + 0.5, d - 0.043, d + 0.038, C.metal);
      }
      const strip = [
        p(mid - 0.041, base + 0.48, length),
        p(mid + 0.041, base + 0.48, length),
        p(mid + 0.041, floor + 1.22, landing),
        p(mid - 0.041, floor + 1.22, landing),
      ];
      quad4(out, 'metal', ...strip, C.metal);
    }
  }
}
function rear(out, mesh, level) {
  solids(mesh, [[site.rear]], site.foundation - site.grade, 14.4, 'wing', C.wing);
  const inset = site.rear.reduce(
    ([x, z], [u, v]) => [x + u / site.rear.length, z + v / site.rear.length],
    [0, 0],
  );
  const shrink = site.rear.map(([x, z]) => [
    inset[0] + (x - inset[0]) * 0.985,
    inset[1] + (z - inset[1]) * 0.985,
  ]);
  extrude(mesh, 'concrete', shrink, Y(14.24), Y(14.69), C.gallery, {
    topSlot: 'gravel',
    topColor: C.roof,
  });
  if (level === 0) return;
  for (const S of outwardRing(site.rear).map((p, i, r) => wallFace(p, r[(i + 1) % r.length]))) {
    if (S.length < 12) continue;
    const n = Math.round(S.length / (level === 1 ? 5.0 : 3.75));
    for (let i = 0; i < n; i++) {
      const u = (S.length * (i + 0.58)) / n;
      opening(out, S, u, Y(6.1), 1.49, 2.12, {
        d: 0.04,
        glassSlot: 'glass',
        glass: C.glass,
        frameSlot: 'concrete',
        frame: C.concrete,
        frameWidth: level === 1 ? 0 : 0.09,
        mullions: level >= 2 ? 1 : 0,
      });
    }
  }
}
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  gallery(out, mesh, level);
  stairs(out, level);
  rear(out, mesh, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
