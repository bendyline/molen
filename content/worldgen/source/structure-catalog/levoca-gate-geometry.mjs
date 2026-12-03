import { beam } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  shingle: { slot: 'roof', graph: 'wood_painted_shingle', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.78 },
};
const C = {
  stone: rgb('b0a597'),
  trim: rgb('c0b198'),
  vault: rgb('918172'),
  tile: rgb('9f5948'),
  shingle: rgb('4f5b54'),
  metal: rgb('505553'),
  glass: rgb('56534b'),
  shield: rgb('aaa080'),
};
const xz = ([x, , z]) => [x, z];

function boundary(ring, d, side) {
  const cuts = [];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    if (a[1] > d === b[1] > d) continue;
    cuts.push(a[0] + ((d - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
  }
  if (cuts.length < 2) throw Error('Arched passage leaves the surveyed gate footprint');
  return side < 0 ? Math.min(...cuts) : Math.max(...cuts);
}

function masonry(out, site, level, F) {
  const { grade: G, passage, outline } = site;
  const color = rgb(site.panelColor);
  const top = G + passage.header;
  for (const [ring, ...holes] of site.openingWalls) {
    extrude(out, 'stone', ring, site.foundation, G + 0.45, C.stone, { holes, top: false });
    extrude(out, 'plaster', ring, G + 0.45, top, color, { holes, top: false });
  }
  extrude(out, 'plaster', outline, top, G + site.eave, color, { top: false });
  const r = passage.width * 0.5;
  const arc = roundArch(r, [5, 8, 11, 14][level]);
  const Y = (h) => G + passage.spring + (h * passage.rise) / r;
  const P = (side, d, h, ahead = 0) =>
    F.P(boundary(passage.footprint, d, side) + side * ahead, h, d);
  for (let i = 0; i + 1 < arc.length; i++) {
    const [a, h] = arc[i];
    const [b, k] = arc[i + 1];
    const A = Y(h),
      B = Y(k);
    const left = (d, y) => P(-1, d, y);
    const right = (d, y) => P(1, d, y);
    quad4(out, 'plaster', left(a, A), left(b, B), left(b, top), left(a, top), color);
    quad4(out, 'plaster', right(b, B), right(a, A), right(a, top), right(b, top), color);
    quad4(out, 'stone', left(b, B), left(a, A), right(a, A), right(b, B), C.vault);
    if (level === 0) continue;
    for (const side of [-1, 1]) {
      const H = site.isTower ? 0.19 : 0.145;
      const corners = [
        P(side, a, A, 0.045),
        P(side, b, B, 0.045),
        P(side, b, B + H, 0.045),
        P(side, a, A + H, 0.045),
      ];
      quad4(out, 'trim', ...(side < 0 ? corners : corners.reverse()), C.trim);
    }
  }
}

function hippedRoof(out, site, F, level) {
  const G = site.grade;
  const center = site.roof.center;
  const rim = outwardRing(site.outline);
  const slice = (s, y) =>
    rim.map(([x, z]) => [center[0] + (x - center[0]) * s, G + y, center[1] + (z - center[1]) * s]);
  const lower = slice(1.066, site.eave - 0.03);
  const shoulder = slice(0.79, site.eave + 1.24);
  const peak = [center[0], G + site.crown, center[1]];
  for (let i = 0; i < rim.length; i++) {
    const k = (i + 1) % rim.length;
    quad4(out, 'shingle', lower[i], lower[k], shoulder[k], shoulder[i], C.shingle);
    tri(out, 'shingle', shoulder[i], shoulder[k], peak, C.shingle);
    if (level >= 2) {
      const p = (a, b, t) => a.map((v, j) => v + (b[j] - v) * t);
      beam(
        out,
        'metal',
        p(shoulder[i], peak, 0.017),
        p(shoulder[i], peak, 0.97),
        0.045,
        0.035,
        C.metal,
      );
    }
  }
  const stem = facade(center, F.along);
  fbox(
    out,
    'metal',
    stem,
    -0.049,
    0.049,
    G + site.crown - 0.021,
    G + site.crown + 1.13,
    -0.049,
    0.049,
    C.metal,
  );
  fbox(
    out,
    'metal',
    stem,
    -0.52,
    0.49,
    G + site.crown + 0.6,
    G + site.crown + 0.664,
    -0.028,
    0.028,
    C.metal,
  );
  const Tip = (u, h) => stem.P(u, G + site.crown + h, 0.028);
  tri(out, 'metal', Tip(-0.66, 0.631), Tip(-0.32, 0.48), Tip(-0.32, 0.79), C.metal);
}

function tiledRoof(out, site, F) {
  const G = site.grade;
  const { near, far, crest, panels } = site.roof;
  const u = ([x, z]) => (x - F.origin[0]) * F.along[0] + (z - F.origin[1]) * F.along[1];
  const y = (p) => {
    const x = u(p);
    const t = x < crest ? (x - near) / (crest - near) : (far - x) / (far - crest);
    return G + site.eave + Math.max(0, t) * (site.crown - site.eave);
  };
  for (const ring of panels) {
    if (!out.addCap('tile', surfaces.tile.graph, ring, [], y, [0, 1, 0], (p) => p, C.tile))
      throw Error('Failed to cap the pedestrian gate roof');
    const wall = outwardRing(ring);
    for (const [i, a] of wall.entries()) {
      const b = wall[(i + 1) % wall.length];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.0001) continue;
      if (Math.abs(y(a) - y(b)) < 0.011 && y(a) > G + site.crown - 0.02) continue;
      quad4(
        out,
        'plaster',
        [a[0], G + site.eave - 0.053, a[1]],
        [b[0], G + site.eave - 0.053, b[1]],
        [b[0], y(b), b[1]],
        [a[0], y(a), a[1]],
        rgb(site.panelColor),
      );
    }
  }
}

function towerDetail(out, site, F, level) {
  const G = site.grade;
  for (const side of [-1, 1]) {
    const loc = (d) => xz(F.P(boundary(site.passage.footprint, d, side), 0, d));
    const from = side * 2.22;
    const edge = wallFace(loc(from), loc(-from));
    const face = {
      ...edge,
      P(u, y, offset = 0) {
        const across = from - 2 * from * (u / edge.length);
        return F.P(boundary(site.passage.footprint, across, side) + side * offset, y, across);
      },
    };
    const u = face.length * 0.52;
    for (const [y, w, h] of [
      [6.1, 0.73, 1.07],
      [8.73, 0.54, 0.84],
    ]) {
      opening(out, face, u, G + y, w, h, {
        glass: C.glass,
        frame: C.trim,
        frameWidth: level ? 0.093 : 0,
        frameDepth: 0.119,
        sill: level > 0,
      });
    }
    if (level === 0) continue;
    const p = (x, y, d = 0.098) => face.P(u + x, G + y, d);
    quad4(out, 'trim', p(-0.3, 5.24), p(0.3, 5.24), p(0.3, 5.85), p(-0.3, 5.85), C.shield);
    if (level > 1) {
      tri(out, 'stone', p(-0.2, 5.71, 0.107), p(0, 5.35, 0.107), p(0.2, 5.71, 0.107), C.stone);
      fbox(out, 'trim', face, u - 0.046, u + 0.046, G + 5.45, G + 5.74, 0.091, 0.134, C.trim);
    }
  }
}

export function buildLevocaGate(sink, site, level) {
  const out = withFootprintCaps(sink);
  const F = facade(site.frame.origin, site.frame.axis);
  masonry(out, site, level, F);
  if (site.isTower) {
    hippedRoof(out, site, F, level);
    towerDetail(out, site, F, level);
  } else {
    tiledRoof(out, site, F);
  }
}
