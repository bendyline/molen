import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  footballFrame,
  markedFootballPitch,
  mix,
  roundedStand,
  spectatorTier,
  stadiumBand,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.79 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#dbe9ed', roughness: 0.44 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  mark: { slot: 'trim', localRef: 'palette:#f1f3e9', roughness: 0.93 },
};
const lower = ['496c9c', '426899', 'bd9a46', 'c5a74b', '476b98', '5578a1', '45678e', 'c4a24c'].map(
  rgb,
);
const upper = ['496a94', '41648f', '54769b', '4e729a', 'aa8c45', 'b89b4b'].map(rgb);
const shell = ['c6c9bf', 'b8bfbb', 'c1c5bf', 'cdd0c6', 'b7bfbc'].map(rgb);
const bright = rgb('d9dbd2'),
  pale = rgb('bfc3bb'),
  gray = rgb('a5a9a2'),
  base = rgb('8f9692');
const glass = rgb('607b86'),
  shadowGlass = rgb('415763'),
  metal = rgb('bfcbc5'),
  slate = rgb('77868a');
const frame = footballFrame(site),
  { p, xy } = frame;
const h = (y) => site.fieldY + y;
const at = ([u, v], y) => p(u, y, v);
const edge = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const sample = (level) => site.sections.filter((_, i) => i % [6, 4, 2, 1][level] === 0);

function canopy(out, level) {
  const ring = sample(level),
    lip = 33.06,
    mid = 34.16;
  const hip = ({ outer: [u, v] }) => 36.26 + 0.76 * Math.max(0, v / 90.7);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const A = at(a.outer, hip(a)),
      B = at(b.outer, hip(b)),
      C = at(b.glass, mid),
      D = at(a.glass, mid);
    const I = at(a.lip, lip),
      J = at(b.lip, lip);
    tri(out, 'roof', D, C, B, shell[i % shell.length]);
    tri(out, 'roof', D, B, A, shell[i % shell.length]);
    quad4(out, 'glass', I, J, C, D, rgb('a5b7b8'));
    quad4(out, 'frame', at(a.lip, lip - 0.51), at(b.lip, lip - 0.51), J, I, metal);
    if (level === 0) continue;
    const underside = ([x, y, z]) => [x, y - 0.28, z];
    tri(out, 'roof', underside(A), underside(B), underside(C), pale);
    tri(out, 'roof', underside(A), underside(C), underside(D), pale);
    quad4(out, 'glass', underside(D), underside(C), underside(J), underside(I), slate);
    if (i % (level === 1 ? 2 : 1) !== 0) continue;
    const root = at(edge(a.outer, a.glass, 0.06), 32.53);
    const end = at(a.lip, 32.57);
    const knee = at(edge(a.outer, a.lip, 0.53), 31.14);
    beam(out, 'frame', root, knee, 0.224, 0.217, metal);
    beam(out, 'frame', knee, end, 0.207, 0.211, metal);
    if (level >= 2) {
      const highA = at(edge(a.outer, a.lip, 0.32), 34.82),
        highB = at(edge(a.outer, a.lip, 0.72), 33.66);
      beam(out, 'frame', root, highA, 0.118, 0.125, metal);
      beam(out, 'frame', highA, knee, 0.122, 0.121, metal);
      beam(out, 'frame', knee, highB, 0.116, 0.129, metal);
      beam(out, 'frame', highB, end, 0.119, 0.131, metal);
      const side = level === 3 ? 0.23 : 0.36;
      for (const t of [side, 1 - side]) {
        const a0 = at(edge(edge(a.lip, b.lip, t), edge(a.glass, b.glass, t), 0.08), 32.8);
        const a1 = at(edge(edge(a.lip, b.lip, t), edge(a.glass, b.glass, t), 0.93), 33.98);
        beam(out, 'frame', a0, a1, 0.088, 0.091, metal);
      }
    }
  }
}

function facade(out, level) {
  const ring = sample(Math.min(level, 2));
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const west = Math.min(a.foot[1], b.foot[1]) > 68;
    const amid = edge(a.foot, a.outer, 0.24),
      bmid = edge(b.foot, b.outer, 0.24);
    const bottom = at(a.foot, -2.98),
      bottomB = at(b.foot, -2.98);
    const skirt = at(amid, 11.13),
      skirtB = at(bmid, 11.13);
    tri(out, 'concrete', bottomB, bottom, skirt, base);
    tri(out, 'concrete', bottomB, skirt, skirtB, base);
    const lo = west ? 28.47 : 19.95;
    const q = at(edge(a.foot, a.outer, 0.66), lo),
      r = at(edge(b.foot, b.outer, 0.66), lo);
    if (west && level > 0) {
      const panel = (slot, l, L, s, t, color) => {
        const A = edge(edge(skirt, q, l), edge(skirtB, r, l), s),
          B = edge(edge(skirt, q, l), edge(skirtB, r, l), t);
        const C = edge(edge(skirt, q, L), edge(skirtB, r, L), t),
          D = edge(edge(skirt, q, L), edge(skirtB, r, L), s);
        tri(out, slot, B, A, D, color);
        tri(out, slot, B, D, C, color);
      };
      for (let floor = 0; floor < 4; floor++) {
        const k = floor / 4,
          next = (floor + 1) / 4;
        panel('concrete', k, k + 0.037, 0, 1, pale);
        panel('frame', k + 0.037, k + 0.188, 0.0, 0.033, metal);
        panel('glass', k + 0.037, k + 0.188, 0.033, 0.985, i % 3 === 0 ? shadowGlass : glass);
        panel('frame', k + 0.037, k + 0.188, 0.985, 1, metal);
        panel('wall', k + 0.188, next, 0, 1, gray);
      }
    } else {
      tri(out, west ? 'glass' : 'wall', skirtB, skirt, q, west ? glass : gray);
      tri(out, west ? 'glass' : 'wall', skirtB, q, r, west ? glass : gray);
    }
    const y = 36.26 + 0.76 * Math.max(0, a.outer[1] / 90.7),
      Y = 36.26 + 0.76 * Math.max(0, b.outer[1] / 90.7);
    const qTop = at(a.outer, y),
      rTop = at(b.outer, Y);
    tri(out, 'roof', r, q, qTop, shell[i % shell.length]);
    tri(out, 'roof', r, qTop, rTop, shell[i % shell.length]);
    if (level === 0) continue;
    const f = wallFace(xy(...b.foot), xy(...a.foot)),
      w = f.length;
    if (w < 2.75) continue;
    const Q = (slot, u, U, l, L, t, d) => fbox(out, slot, f, u, U, h(l), h(L), d, d + 0.084, t);
    Q('glass', 0.33, w - 0.32, 2.14, 6.56, shadowGlass, -0.47);
    Q('frame', 0.02, w - 0.02, 7.07, 7.39, metal, -0.36);
    if (level >= 2) {
      Q('wall', w * 0.48, w * 0.6, -0.12, 10.68, pale, -0.21);
    }
  }
}

function platforms(out, mesh, level) {
  for (const { id, outline } of site.ext) {
    const y = id === 384175266 ? 8.9 : id === 384175263 ? 13.22 : 7.24;
    extrude(mesh, 'concrete', outline, h(-3.32), h(y), base, { topSlot: 'wall', topColor: pale });
    if (level === 0) continue;
    const perimeter = outwardRing(outline);
    for (const [i, a] of perimeter.entries()) {
      const f = wallFace(a, perimeter[(i + 1) % perimeter.length]),
        w = f.length;
      if (w < 2.7) continue;
      fbox(out, 'glass', f, 0.38, w - 0.38, h(y - 5.31), h(y - 0.68), 0.02, 0.114, glass);
      fbox(out, 'frame', f, 0.08, w - 0.08, h(y - 0.37), h(y + 0.38), 0.017, 0.21, metal);
      if (level < 2) continue;
      const count = Math.max(1, Math.round(w / 5.14));
      for (let j = 0; j < count; j++) {
        const u = (w * (j + 0.38)) / count;
        fbox(out, 'frame', f, u - 0.07, u + 0.07, h(y - 5.36), h(y - 0.62), 0.08, 0.23, pale);
      }
    }
  }
}

function bowls(out, level) {
  spectatorTier(
    out,
    frame,
    { front: [57.8, 38.45, 5.1], back: [72.1, 57.45, 14.9], height: [0.64, 13.46], rows: 30 },
    lower,
    level,
  );
  spectatorTier(
    out,
    frame,
    { front: [74.45, 59.23, 16.4], back: [87.37, 73.21, 21.6], height: [16.2, 28.93], rows: 29 },
    upper,
    level,
  );
  const path = roundedStand([72.34, 57.96, 15.1], level > 1 ? 6 : 3, level > 1 ? 3 : 1).reverse();
  const back = roundedStand([87.55, 73.49, 21.6], level > 1 ? 6 : 3, level > 1 ? 3 : 1).reverse();
  stadiumBand(out, 'concrete', frame, path, 13.41, path, 14.05, gray);
  stadiumBand(out, 'glass', frame, path, 14.05, path, 16.37, glass);
  stadiumBand(out, 'wall', frame, back, 28.87, back, 34.42, gray);
  if (level === 0) return;
  for (const v of [-1, 1]) {
    const F = wallFace(xy(v * 84.73, 13.15), xy(v * 84.73, -13.15));
    fbox(out, 'glass', F, 5.2, 21.1, h(26.13), h(31.3), -0.11, 0.17, shadowGlass);
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  markedFootballPitch(out, mesh, frame, site, level);
  facade(out, level);
  platforms(out, mesh, level);
  bowls(out, level);
  canopy(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -4 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -4 });
export const buildStreet = outward((out) => build(out, 2), { grade: -4, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -4 });
export const buildMaster = buildCloseup;
