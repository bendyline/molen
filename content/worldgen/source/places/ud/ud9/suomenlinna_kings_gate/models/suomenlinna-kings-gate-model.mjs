import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { passageRoof } from '../../../../../structure-catalog/suomenlinna-passage.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  granite: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  floor: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
};
const C = {
  rubble: rgb('777276'),
  trim: rgb('a19a8d'),
  dark: rgb('736e68'),
  tread: rgb('a09b8e'),
  turf: rgb('868761'),
  iron: rgb('565752'),
  stones: ['9e9489', 'ada498', 'a89f91', '958d83', 'a29a93', 'b5aca2'].map(rgb),
};
const G = site.grade;
const { outline, passage, crown } = site;
const F = facade(site.frame.origin, site.frame.axis);
const portal = facade(
  F.origin,
  F.normal.map((x) => -x),
);
const ring = outwardRing(outline);
const p = ([x, , z]) => [x, z];

function stoneCurtain(out, level) {
  for (const [walls, ...holes] of site.openingWalls)
    extrude(out, 'rubble', walls, site.foundation, G + passage.header, C.rubble, {
      holes,
      top: false,
    });
  const edge = passageRoof(out, F, passage, G, [8, 10, 14, 20][level], {
    wall: 'rubble',
    vault: 'granite',
    wallColor: C.rubble,
    vaultColor: C.dark,
  });
  extrude(out, 'rubble', ring, G + passage.header, crown - 0.33, C.rubble, { top: false });
  extrude(out, 'turf', ring, crown - 0.33, crown, C.turf);
  ribbon(out, 'granite', ring, crown - 0.45, crown - 0.31, C.trim, { offset: 0.08, inset: 0.012 });
  if (level >= 1)
    for (const [walls] of site.openingWalls)
      ribbon(out, 'granite', walls, G + 1.37, G + 1.54, C.dark, {
        offset: 0.065,
        inset: 0.019,
        minLength: 0.5,
      });
  const r = passage.width * 0.5,
    [L, R] = edge(0);
  quad4(
    out,
    'floor',
    F.P(L - 0.08, G, -r),
    F.P(L - 0.08, G, r),
    F.P(R + 0.34, G, r),
    F.P(R + 0.34, G, -r),
    C.tread,
  );
  return edge;
}

function ashlarPortal(out, edge, level) {
  const r = passage.width * 0.5;
  const P = (width, y, forward = 0) =>
    F.P(edge(Math.max(-r, Math.min(r, width)))[1] + forward, y, width);
  const rows = level === 0 ? 2 : 9;
  const top = G + 3.93;
  for (const side of [-1, 1]) {
    const faceDepth = edge(side * r)[1] + 0.044;
    for (let i = 0; i < rows; i++) {
      const Y = G + ((top - G) * i) / rows;
      const H = G + ((top - G) * (i + 1)) / rows - 0.012;
      const w = 0.71 + [0, 0.095, -0.055][i % 3];
      const edges = side < 0 ? [r, r + w] : [-r - w, -r];
      fbox(
        out,
        'granite',
        portal,
        ...edges,
        Y,
        H,
        faceDepth - 0.14,
        faceDepth + 0.096,
        C.stones[(i + (side + 1)) % C.stones.length],
      );
    }
  }
  const cornice = edge(0)[1] + 0.135;
  fbox(
    out,
    'granite',
    portal,
    -r - 0.89,
    r + 0.89,
    G + 3.68,
    G + 3.89,
    cornice - 0.26,
    cornice + 0.16,
    C.trim,
  );
  fbox(
    out,
    'granite',
    portal,
    -r - 0.78,
    r + 0.78,
    G + 3.88,
    G + 4.28,
    cornice - 0.19,
    cornice + 0.115,
    C.stones[2],
  );
  fbox(
    out,
    'granite',
    portal,
    -r - 0.64,
    r + 0.64,
    G + 4.28,
    G + 4.42,
    cornice - 0.12,
    cornice + 0.12,
    C.dark,
  );
  const arc = roundArch(r, [8, 10, 14, 20][level]);
  for (let j = 0; j + 1 < arc.length; j++) {
    const [a, b] = arc[j],
      [c, d] = arc[j + 1];
    const h = G + passage.spring;
    const inset = level >= 1 ? 0.012 : 0;
    const A = h + (b * passage.rise) / r,
      B = h + (d * passage.rise) / r;
    quad4(
      out,
      'granite',
      P(c - inset, B, 0.115),
      P(a + inset, A, 0.115),
      P((a + inset) * 1.28, A + 0.34, 0.154),
      P((c - inset) * 1.28, B + 0.34, 0.154),
      C.stones[j % C.stones.length],
    );
  }
  if (level >= 2) {
    for (const u of [-1.36, 1.36]) {
      const depth = edge(-Math.sign(u) * r)[1] + 0.149;
      fbox(
        out,
        'iron',
        portal,
        u - 0.034,
        u + 0.034,
        G + 0.56,
        G + 2.23,
        depth,
        depth + 0.049,
        C.iron,
      );
      for (const y of [G + 0.55, G + 2.15])
        fbox(out, 'iron', portal, u - 0.075, u + 0.075, y, y + 0.093, depth, depth + 0.07, C.iron);
    }
  }
}

function stair(out, level) {
  const start = passage.front + 0.42;
  const width = 3.1;
  for (const [i, { u: distance, outline, y: height }] of site.stairs.entries()) {
    const base = i === site.stairs.length - 1 ? site.foundation : height - 0.185;
    extrude(out, 'granite', outline, base, height, C.stones[(i + 1) % C.stones.length], {
      topSlot: 'floor',
      topColor: C.tread,
    });
    if (level >= 2) {
      for (const d of [-1.18, 1.18]) {
        beam(
          out,
          'granite',
          F.P(distance - 0.79, height + 0.002, d),
          F.P(distance - 0.039, height + 0.002, d),
          0.031,
          0.012,
          C.dark,
        );
      }
    }
  }
  const landing = facade(
    p(F.P(start, 0, 0)),
    F.normal.map((x) => -x),
  );
  fbox(out, 'floor', landing, -width, width, G - 0.24, G, -0.87, 0.79, C.tread);
  if (level >= 1)
    for (const side of [-1, 1]) {
      const ends = [1.89, 3.48, 5.02];
      const rail = ends.map((distance, i) => {
        const base = F.P(start + distance, G - 0.14 - i * 0.17, side * 2.95);
        const top = [base[0], base[1] + 0.75, base[2]];
        beam(out, 'iron', base, top, 0.049, 0.049, C.iron);
        return top;
      });
      for (let j = 0; j + 1 < rail.length; j++)
        beam(out, 'iron', rail[j], rail[j + 1], 0.062, 0.055, C.iron);
    }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  const edge = stoneCurtain(out, level);
  ashlarPortal(out, edge, level);
  stair(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
