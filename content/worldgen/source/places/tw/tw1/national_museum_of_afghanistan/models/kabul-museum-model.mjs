import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.97 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.72 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
};
const C = {
  wall: rgb('989b83'),
  base: rgb('8e8774'),
  trim: rgb('c6c1a9'),
  roof: rgb('7e827b'),
  glass: rgb('4a5650'),
  wood: rgb('615b4a'),
  bright: rgb('ded8c4'),
  column: rgb('aaa992'),
};
const F = facade(site.frame.origin, site.frame.axis);
const G = site.grade;
const world = (u, d) => {
  const [x, , z] = F.P(u, 0, d);
  return [x, z];
};
const rect = (a, b, d, e) => [world(a, d), world(b, d), world(b, e), world(a, e)];
const strip = (out, s, S, a, b, low, high, inner, outer, color = C[s]) =>
  fbox(out, s, S, a, b, G + low, G + high, inner, outer, color);

function window(out, S, u, y, width, height, level, { arch = false, door = false } = {}) {
  const slot = door ? 'wood' : 'glass';
  const w = width * 0.5,
    h = G + y;
  if (level >= 2) {
    opening(out, S, u, h, width, height, {
      head: arch ? 'round' : 'flat',
      d: 0.061,
      frameSlot: 'trim',
      glassSlot: slot,
      frame: C.trim,
      glass: C[slot],
      frameWidth: 0.09,
      frameDepth: 0.13,
      mullions: door ? 0 : level === 3 ? 3 : 2,
      transoms: door ? 0 : level === 3 ? 2 : 1,
      sill: !door,
    });
    return;
  }
  const P = (x, v) => S.P(u + x, h + v, 0.072);
  if (arch) {
    fan(
      out,
      slot,
      [
        P(-w, 0),
        P(w, 0),
        ...roundArch(w, 5)
          .reverse()
          .map(([x, v]) => P(x, height - w + v)),
      ],
      C[slot],
    );
  } else {
    quad4(out, slot, P(-w, 0), P(w, 0), P(w, height), P(-w, height), C[slot]);
  }
}

function centerBay(out, level) {
  const [a, b] = site.bow;
  const depth = 19.5,
    divisions = level <= 1 ? 6 : 14;
  const points = Array.from({ length: divisions + 1 }, (_, i) => {
    const t = i / divisions;
    return world(a + (b - a) * t, depth + 1.52 * Math.sin(Math.PI * t));
  });
  const ring = [world(a, 17.82), world(b, 17.82), ...points.slice().reverse()];
  extrude(out, 'base', ring, site.foundation, G + 0.65, C.base);
  extrude(out, 'wall', ring, G + 0.58, G + 10.24, C.wall, { topSlot: 'roof', topColor: C.roof });
  extrude(out, 'trim', ring, G + 9.41, G + 9.75, C.trim);
  for (let i = 0; i < divisions; i++) {
    const S = wallFace(points[i], points[i + 1]);
    strip(out, 'trim', S, -0.012, S.length + 0.012, 10.06, 10.27, -0.08, 0.18);
    strip(out, 'trim', S, -0.012, S.length + 0.012, 11.14, 11.32, -0.08, 0.21, C.bright);
    strip(out, 'wall', S, 0, S.length, 10.26, 10.43, -0.01, 0.07, C.column);
    const count = level <= 1 ? 2 : 3;
    for (let j = 0; j < count; j++) {
      const u = (S.length * (j + 0.5)) / count;
      strip(out, 'trim', S, u - 0.065, u + 0.065, 10.42, 11.16, -0.04, 0.09);
    }
  }
  for (const t of [0.2, 0.5, 0.8]) {
    const j = Math.floor(t * divisions),
      S = wallFace(points[j], points[j + 1]);
    window(out, S, S.length * 0.5, 5.62, 1.42, 3.02, level, { arch: true });
    if (t !== 0.5) window(out, S, S.length * 0.5, 1.38, 1.39, 2.16, level);
  }
  const middle = (a + b) * 0.5;
  strip(out, 'trim', F, middle - 1.88, middle + 1.88, 0.04, 4.7, 20.65, 21.41, C.bright);
  const portal = facade(world(0, 21.42), site.frame.axis);
  window(out, portal, middle, 0.2, 2.03, 4.01, level, { arch: true, door: true });
  for (const [low, high, extension] of [
    [0.04, 0.24, 22.26],
    [0.24, 0.43, 21.93],
    [0.43, 0.61, 21.63],
  ])
    strip(out, 'base', F, middle - 2.08, middle + 2.08, low, high, 20.56, extension);
}

function build(sink, level) {
  const out = withFootprintCaps(sink),
    ring = site.buildingOutline;
  extrude(out, 'base', ring, site.foundation, G + 0.62, C.base);
  extrude(out, 'wall', ring, G + 0.58, G + 9.36, C.wall, { topSlot: 'roof', topColor: C.roof });
  for (const [low, high, depth] of [
    [0.56, 0.74, 0.067],
    [8.98, 9.14, 0.14],
    [9.14, 9.43, 0.24],
  ]) {
    const edge = outwardRing(ring);
    for (let i = 0; i < edge.length; i++) {
      const S = wallFace(edge[i], edge[(i + 1) % edge.length]);
      strip(out, 'trim', S, 0, S.length, low, high, -0.13, depth);
    }
  }
  // Front window depths are measured from the garden façade.
  const front = facade(world(0, 19.5), site.frame.axis);
  for (const [start, end] of [
    [0, 27.39],
    [42.56, 73.88],
  ]) {
    const count = start === 0 ? 6 : 7;
    for (let i = 0; i < count; i++) {
      const u = start + ((end - start) * (i + 0.5)) / count;
      window(out, front, u, 1.16, 1.4, 2.28, level);
      window(out, front, u, 5.47, 1.43, 2.55, level);
      if (level >= 1) {
        const p = start + ((end - start) * i) / count + 0.11;
        strip(out, 'wall', front, p - 0.17, p + 0.17, 0.73, 9.06, -0.09, 0.17, C.column);
      }
    }
  }
  if (level >= 1) {
    const edge = outwardRing(ring);
    for (let i = 0; i < edge.length; i++) {
      const S = wallFace(edge[i], edge[(i + 1) % edge.length]);
      if (S.normal[0] * F.normal[0] + S.normal[1] * F.normal[1] > 0.99 || S.length < 4) continue;
      const count = Math.max(1, Math.floor(S.length / 4.35));
      for (let j = 0; j < count; j++) {
        const u = (S.length * (j + 0.5)) / count;
        window(out, S, u, 1.16, 1.21, 2.03, level);
        window(out, S, u, 5.32, 1.27, 2.35, level);
      }
    }
    extrude(out, 'roof', rect(31.24, 38.37, -17.5, -11.48), G + 9.31, G + 9.96, C.roof);
  }
  centerBay(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
