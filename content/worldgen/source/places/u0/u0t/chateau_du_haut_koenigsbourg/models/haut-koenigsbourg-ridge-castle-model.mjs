import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.96 },
  dressed: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  tiles: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.89 },
  shadow: { slot: 'door', localRef: 'deep-castle-glazing', roughness: 0.71 },
};
const C = {
  wall: rgb('ba8e75'),
  base: rgb('a78a77'),
  trim: rgb('c6a68e'),
  tile: rgb('935e47'),
  copper: rgb('779080'),
  shade: rgb('4e453c'),
};
const white = 'palette:#ffffff';
const at = ([x, z], y) => [x, y, z];

function simplify(ring, tolerance) {
  const out = ring.filter(
    (p, i) => !i || Math.hypot(p[0] - ring[i - 1][0], p[1] - ring[i - 1][1]) > 0.002,
  );
  if (out.length > 3 && Math.hypot(out[0][0] - out.at(-1)[0], out[0][1] - out.at(-1)[1]) < 0.002)
    out.pop();
  for (let i = 0; i < out.length && out.length > 3; i++) {
    const a = out[(i + out.length - 1) % out.length],
      b = out[i],
      c = out[(i + 1) % out.length];
    const dx = c[0] - a[0],
      dz = c[1] - a[1],
      l = Math.hypot(dx, dz);
    if (!l) continue;
    const u = ((b[0] - a[0]) * dx + (b[1] - a[1]) * dz) / l;
    if (u >= 0 && u <= l && Math.abs((b[0] - a[0]) * dz - (b[1] - a[1]) * dx) / l < tolerance) {
      out.splice(i, 1);
      i = Math.max(-1, i - 2);
    }
  }
  return out;
}

function area(ring) {
  return (
    Math.abs(
      ring.reduce((n, p, i) => {
        const q = ring[(i + 1) % ring.length];
        return n + p[0] * q[1] - p[1] * q[0];
      }, 0),
    ) * 0.5
  );
}

function roof(out, item, crest, detail) {
  const points = outwardRing(simplify(item.ring, detail ? 0.065 : 1.45));
  if (detail === 0 || item.role === 'keep' || item.role === 'bastion') {
    const cap = crest + item.rise;
    const slot = item.role === 'keep' ? 'copper' : 'tiles',
      color = item.role === 'keep' ? C.copper : C.tile;
    for (let i = 0; i < points.length; i++)
      tri(
        out,
        slot,
        at(points[i], crest),
        at(points[(i + 1) % points.length], crest),
        at(item.center, cap),
        color,
      );
    if (detail && item.role === 'keep') {
      const [x, z] = item.center;
      lathe(
        out,
        'copper',
        [x, z],
        [
          [cap - 0.23, 0.31, 0.31],
          [cap + 0.48, 0.13, 0.13],
          [cap + 0.61, 0.042, 0.042],
        ],
        6,
        C.copper,
      );
    }
    return;
  }
  const [, [low, high]] = item.extent;
  const mid = (low + high) * 0.5;
  const height = (p) => {
    const v = p.reduce((s, x, i) => s + (x - item.origin[i]) * item.cross[i], 0);
    return crest + item.rise * Math.max(0, 1 - Math.abs((v - mid) / ((high - low) * 0.5)));
  };
  for (const [outer, ...holes] of item.roofCells) {
    const plan = simplify(outer, detail ? 0.032 : 0.35);
    if (area(plan) < 0.027) continue;
    if (
      !out.addCap(
        'tiles',
        white,
        plan,
        holes.map((r) => simplify(r, 0.04)),
        height,
        [0, 1, 0],
        (p) => p,
        C.tile,
      )
    )
      throw Error('Haut-Kœnigsbourg roof plan ' + item.way);
    const r = outwardRing(plan);
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length],
        h = height(a),
        k = height(b);
      if (h > crest + 0.013) tri(out, 'sandstone', at(a, crest), at(b, crest), at(a, h), C.wall);
      if (k > crest + 0.013) tri(out, 'sandstone', at(b, crest), at(b, k), at(a, h), C.wall);
    }
  }
}

function details(out, item, crest, detail) {
  const isWall = item.role === 'wall',
    isKeep = item.role === 'keep';
  const r = outwardRing(simplify(item.ring, 0.11));
  for (let i = 0; i < r.length; i++) {
    const W = wallFace(r[i], r[(i + 1) % r.length]);
    if (W.length < 1.41) continue;
    if (isWall || isKeep || item.role === 'bastion') {
      fbox(out, 'dressed', W, 0, W.length, crest - 0.25, crest + 0.06, -0.35, 0.071, C.trim);
      if (isWall && detail > 1) {
        const n = Math.floor(W.length / 3.18);
        for (let j = 0; j < n; j++) {
          const u = ((j + 0.5) * W.length) / n;
          fbox(
            out,
            'sandstone',
            W,
            u - 0.6,
            u + 0.6,
            crest - 0.09,
            crest + 0.83,
            -0.39,
            0.039,
            C.wall,
          );
        }
      }
    }
    if (isWall || detail === 1) continue;
    const n = Math.floor(W.length / (isKeep ? 3.28 : 4.7));
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) * W.length) / n;
      for (const delta of isKeep ? [8.2, 16.1, 24.2] : [item.height * 0.42, item.height * 0.72]) {
        opening(out, W, x, item.grade + delta, isKeep ? 0.74 : 1.15, isKeep ? 2.36 : 1.65, {
          d: 0.025,
          glass: C.shade,
          glassSlot: 'shadow',
          frameSlot: 'dressed',
          frame: C.trim,
          frameWidth: detail === 3 ? 0.076 : 0,
          frameDepth: 0.115,
          sill: detail === 3,
          head: isKeep && detail === 3 ? 'round' : 'flat',
          mullions: detail === 3 ? 1 : 0,
        });
      }
    }
  }
}

function room(out, item, detail) {
  const crest = item.grade + item.height;
  const tolerance = detail === 0 ? 1.27 : detail === 1 ? 0.25 : 0.047;
  for (const [outer, ...holes] of item.masses) {
    const ring = simplify(outer, tolerance);
    if (area(ring) < 0.022) continue;
    extrude(out, 'sandstone', ring, item.base, crest, item.role === 'wall' ? C.base : C.wall, {
      holes: holes.map((r) => simplify(r, tolerance)),
      topSlot: item.role === 'wall' ? 'dressed' : 'tiles',
      topColor: item.role === 'wall' ? C.trim : C.tile,
    });
  }
  for (const slot of item.openings) {
    const cut = site.cuts.find((p) => p.way === slot.way);
    const underside = cut.grade + 3.4;
    if (underside >= crest - 0.04) continue;
    for (const [outer, ...holes] of slot.polygons) {
      const ring = simplify(outer, 0.024);
      if (area(ring) < 0.019) continue;
      extrude(out, 'sandstone', ring, underside, crest, C.wall, {
        holes,
        top: false,
        bottom: true,
      });
    }
  }
  if (item.rise) roof(out, item, crest, detail);
  if (detail) details(out, item, crest, detail);
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  for (const item of site.sections) room(out, item, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
